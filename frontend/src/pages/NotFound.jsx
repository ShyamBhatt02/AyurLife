import { Link } from 'react-router-dom';
import Container from '../components/common/Container';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-serif text-6xl font-bold text-herb-300">404</p>
      <h1 className="mt-4 text-2xl font-bold text-herb-900">Page Not Found</h1>
      <p className="mt-2 text-herb-500">The page you're looking for doesn't exist or has moved.</p>
      <Button as={Link} to="/" className="mt-6">Back to Home</Button>
    </Container>
  );
}
