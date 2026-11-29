const utf8 = 1 << 11;
const dosDate = 0x0021; // 1 January 1980
const zipVersion = 20;

// PKWARE ZIP specification, sections 4.3.7, 4.3.12 and 4.3.16.
// The dossier contains compressed PDFs, so the archive uses the Store method.
export function createStoredZip(files: Record<string, Uint8Array>): Blob {
  const encoder = new TextEncoder();
  const entries = Object.entries(files);
  const fileParts: BlobPart[] = [];
  const directoryParts: BlobPart[] = [];
  let fileOffset = 0;
  let directorySize = 0;

  for (const [filename, contents] of entries) {
    const name = encoder.encode(filename);
    if (name.length > 0xffff || contents.length >= 0xffffffff) {
      throw new RangeError('Dossier file exceeds the ZIP size limit.');
    }
    const checksum = crc32(contents);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, zipVersion, true);
    local.setUint16(6, utf8, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, checksum, true);
    local.setUint32(18, contents.length, true);
    local.setUint32(22, contents.length, true);
    local.setUint16(26, name.length, true);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, zipVersion, true);
    central.setUint16(6, zipVersion, true);
    central.setUint16(8, utf8, true);
    central.setUint16(14, dosDate, true);
    central.setUint32(16, checksum, true);
    central.setUint32(20, contents.length, true);
    central.setUint32(24, contents.length, true);
    central.setUint16(28, name.length, true);
    central.setUint32(42, fileOffset, true);

    fileParts.push(local.buffer, name, contents);
    directoryParts.push(central.buffer, name);
    fileOffset += local.byteLength + name.length + contents.length;
    directorySize += central.byteLength + name.length;
  }

  if (entries.length >= 0xffff || fileOffset + directorySize >= 0xffffffff) {
    throw new RangeError('Dossier exceeds the ZIP size limit.');
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, fileOffset, true);
  return new Blob([...fileParts, ...directoryParts, end.buffer], {type: 'application/zip'});
}

function crc32(contents: Uint8Array): number {
  let checksum = 0xffffffff;
  for (let index = 0; index < contents.length; index++) {
    checksum ^= contents[index];
    for (let bit = 0; bit < 8; bit++) {
      checksum = (checksum >>> 1) ^ (checksum & 1 ? 0xedb88320 : 0);
    }
  }
  return (checksum ^ 0xffffffff) >>> 0;
}
