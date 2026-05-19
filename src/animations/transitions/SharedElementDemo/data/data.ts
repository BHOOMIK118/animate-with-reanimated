import {ImageSourcePropType} from 'react-native';

export type Data = {
  name: string;
  location: string;
  image: ImageSourcePropType;
  about: string;
};

const data: Data[] = [
  {
    name: 'Kelingking Beach',
    location: 'Bali, Indonesia',
    image: {
      uri: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    },
    about:
      'Kelingking Beach is one of the most iconic spots in Nusa Penida with its dramatic T-Rex shaped cliff. The turquoise waters and white sand below are breathtaking, though the steep descent requires careful navigation. A must-see destination for adventurous travellers.',
  },
  {
    name: 'Diamond Beach',
    location: 'Bali, Indonesia',
    image: {
      uri: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&q=80',
    },
    about:
      'Diamond Beach on Nusa Penida is named after the crystal-clear diamond-like waves crashing against its white sandy shore. Towering limestone cliffs frame this hidden gem accessible via steep wooden stairs carved into the cliff face.',
  },
  {
    name: 'Canggu Beach',
    location: 'Bali, Indonesia',
    image: {
      uri: 'https://images.unsplash.com/photo-1559628233-100c798642d4?w=800&q=80',
    },
    about:
      'Canggu is Bali\'s laid-back beach town beloved by surfers and digital nomads alike. Black volcanic sand beaches, chic cafes, rice paddies, and a bohemian atmosphere make it one of the most sought-after coastal neighbourhoods on the island.',
  },
  {
    name: 'Broken Beach',
    location: 'Bali, Indonesia',
    image: {
      uri: 'https://images.unsplash.com/photo-1604928141064-207a2c6a2d04?w=800&q=80',
    },
    about:
      'Broken Beach, locally known as Pasih Uug, features a stunning natural archway carved by the ocean into the cliffside. The circular cove below is a natural aquarium home to rays and sharks that can be observed from the clifftop viewpoint.',
  },
];

export default data;
