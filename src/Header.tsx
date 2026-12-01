import React from 'react';
import {Link, Text, View} from '@react-pdf/renderer';
import {Avatar} from './Avatar';
import {headerStyles as styles} from './Header.styles';
import {LanguageCode} from './services/language';
import {CVContact} from './types/types';

const contactLabels = {
  de: {email: 'E-Mail', phone: 'Telefon', address: 'Anschrift'},
  en: {email: 'Email', phone: 'Phone', address: 'Address'},
};

interface Props {
  image: string;
  title: string;
  role?: string;
  focus: string;
  introduction: string;
  contact?: CVContact;
  language: LanguageCode;
}

export function Header({image, title, role, focus, introduction, contact, language}: Props) {
  const labels = contactLabels[language];

  return (
    <View style={styles.header}>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {role && <Text style={styles.role}>{role}</Text>}
        <Text style={styles.focus}>{focus}</Text>
        <Text style={styles.introduction}>{introduction}</Text>
        {contact && (
          <View style={styles.contact} wrap={false}>
            <Text>
              {labels.email}{': '}
              <Link src={`mailto:${contact.email}`} style={styles.contactLink}>{contact.email}</Link>
            </Text>
            <Text>{labels.phone}: {contact.phone}</Text>
            <Text>{labels.address}: {contact.address}</Text>
            {contact.linkedin && (
              <Text><Link src={contact.linkedin} style={styles.contactLink}>LinkedIn</Link></Text>
            )}
          </View>
        )}
      </View>
      <Avatar image={image}/>
    </View>
  );
}
