export interface OnboardingData {
  id: number;
  text: string;
  textColor: string;
  backgroundColor: string;
}

const data: OnboardingData[] = [
  {
    id: 1,
    text: 'Declarative Fluid Motion',
    textColor: '#109a78',
    backgroundColor: '#cde6d5',
  },
  {
    id: 2,
    text: 'Thread-Isolated Physics',
    textColor: '#1e2169',
    backgroundColor: '#cfe4e4',
  },
  {
    id: 3,
    text: 'Immersive 3D Showcases',
    textColor: '#F15937',
    backgroundColor: '#faeb8a',
  },
];

export default data;
