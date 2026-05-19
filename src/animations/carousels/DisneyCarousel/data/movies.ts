import {ImageSourcePropType} from 'react-native';

export interface MovieType {
  name: string;
  image: ImageSourcePropType;
  titleImage: ImageSourcePropType;
  release: string;
  languages: string;
  genre: string;
}

export const movies: MovieType[] = [
  {
    name: 'Loki',
    image: require('../../../../../assets/disneyImages/Loki.png'),
    titleImage: require('../../../../../assets/disneyImages/LokiTitle.png'),
    release: '2023',
    languages: 'English',
    genre: 'Action',
  },
  {
    name: 'Luca',
    image: require('../../../../../assets/disneyImages/Luca.png'),
    titleImage: require('../../../../../assets/disneyImages/LucaTitle.png'),
    release: '2021',
    languages: '6 Languages',
    genre: 'Family - Comedy',
  },
  {
    name: 'Guardian Of Galaxy Vol.3',
    image: require('../../../../../assets/disneyImages/Guardian.png'),
    titleImage: require('../../../../../assets/disneyImages/GuardianTitle.png'),
    release: '2023',
    languages: 'English',
    genre: 'Action - Superhero',
  },
  {
    name: 'Elemental',
    image: require('../../../../../assets/disneyImages/Elemental.png'),
    titleImage: require('../../../../../assets/disneyImages/ElementalTitle.png'),
    release: '2023',
    languages: '2 Languages',
    genre: 'Comedy - Kids',
  },
  {
    name: 'The Little Mermaid',
    image: require('../../../../../assets/disneyImages/Mermaid.png'),
    titleImage: require('../../../../../assets/disneyImages/MermaidTitle.png'),
    release: '2023',
    languages: 'English',
    genre: 'Family - Musical',
  },
];
