export interface ActivityType {
  name: string;
  date: string;
  price: string;
  iconName: 'play' | 'music' | 'disc' | 'send' | 'youtube' | 'tv' | 'gamepad';
  cardId: number;
}

export interface DataType {
  cardId: number;
  name: string;
  number: string;
  exp: string;
  cvv: string;
  type: 'mastercard' | 'visa';
  backgroundColor: string;
  activity: ActivityType[];
}

const data: DataType[] = [
  {
    cardId: 1,
    name: 'Rakha Wibowo',
    number: '1234 5678 9101 1121',
    exp: '12/29',
    cvv: '123',
    type: 'mastercard',
    backgroundColor: '#3b82f6', // Premium Indigo
    activity: [
      {
        name: 'Netflix',
        date: '20 Min ago',
        price: '-$22.99',
        iconName: 'play',
        cardId: 1,
      },
      {
        name: 'Spotify',
        date: '1 Hour ago',
        price: '-$10.99',
        iconName: 'music',
        cardId: 1,
      },
      {
        name: 'Apple Music',
        date: '6 Hour ago',
        price: '-$10.99',
        iconName: 'disc',
        cardId: 1,
      },
      {
        name: 'Paypal',
        date: '1 Day ago',
        price: '+$1200',
        iconName: 'send',
        cardId: 1,
      },
      {
        name: 'Youtube Premium',
        date: '1 Day ago',
        price: '-$10.99',
        iconName: 'youtube',
        cardId: 1,
      },
      {
        name: 'Apple TV',
        date: '2 Day ago',
        price: '-$50.99',
        iconName: 'tv',
        cardId: 1,
      },
      {
        name: 'Steam',
        date: '2 Day ago',
        price: '-$50.99',
        iconName: 'gamepad',
        cardId: 1,
      },
    ],
  },
  {
    cardId: 2,
    name: 'Rakha Wibowo',
    number: '4321 8765 1019 1211',
    exp: '08/30',
    cvv: '987',
    type: 'visa',
    backgroundColor: '#ec4899', // Elegant Rose
    activity: [
      {
        name: 'Paypal',
        date: '5 Min ago',
        price: '+$700',
        iconName: 'send',
        cardId: 2,
      },
      {
        name: 'Steam',
        date: '40 min ago',
        price: '-$50.99',
        iconName: 'gamepad',
        cardId: 2,
      },
    ],
  },
  {
    cardId: 3,
    name: 'Rakha Wibowo',
    number: '9876 5432 1011 2131',
    exp: '04/28',
    cvv: '564',
    type: 'visa',
    backgroundColor: '#8b5cf6', // Electric Purple
    activity: [
      {
        name: 'Apple TV',
        date: '25 Min ago',
        price: '-$50.99',
        iconName: 'tv',
        cardId: 3,
      },
      {
        name: 'Paypal',
        date: '3 Hour ago',
        price: '+$900',
        iconName: 'send',
        cardId: 3,
      },
      {
        name: 'Spotify',
        date: '10 Hour ago',
        price: '-$10.99',
        iconName: 'music',
        cardId: 3,
      },
    ],
  },
];

export {data};
