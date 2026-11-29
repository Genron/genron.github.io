import React from 'react';
import {Image, StyleSheet} from '@react-pdf/renderer';

export function Avatar({image}: {image: string}) {
  return <Image src={image} style={styles.image}/>;
}

const styles = StyleSheet.create({
  image: {
    width: 85,
    height: 106,
    borderRadius: 5,
    objectFit: 'cover',
    objectPosition: '50% 40%',
  },
});
