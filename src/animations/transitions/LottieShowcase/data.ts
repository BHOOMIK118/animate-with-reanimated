import { RAMEN_LOTTIE_JSON } from '@/src/data/ramenLottie';
import { TENNIS_LOTTIE_JSON } from '@/src/data/tennisLottie';

export interface OnboardingData {
  id: number;
  text: string;
  textColor: string;
  backgroundColor: string;
  animation: any;
}

const data: OnboardingData[] = [
  {
    id: 1,
    text: 'Ramen Character',
    textColor: '#005b4f',
    backgroundColor: '#D4F5C4',
    animation: RAMEN_LOTTIE_JSON,
  },
  {
    id: 2,
    text: 'Tennis Robot',
    textColor: '#1e2169',
    backgroundColor: '#C4E4F5',
    animation: TENNIS_LOTTIE_JSON,
  },
  {
    id: 3,
    text: 'Add Music',
    textColor: '#F15937',
    backgroundColor: '#F5E6C4',
    animation: {uri: 'https://assets3.lottiefiles.com/packages/lf20_j1adxtyb.json'},
  },
];

export default data;
