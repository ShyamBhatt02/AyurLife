import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

export default function StarRating({ rating = 0, size = 14, showValue = false }) {
  const stars = [];
  const rounded = Math.round(rating * 2) / 2;

  for (let i = 1; i <= 5; i++) {
    if (rounded >= i) stars.push(<FaStar key={i} size={size} className="text-turmeric-400" />);
    else if (rounded + 0.5 === i) stars.push(<FaStarHalfAlt key={i} size={size} className="text-turmeric-400" />);
    else stars.push(<FaRegStar key={i} size={size} className="text-turmeric-300" />);
  }

  return (
    <div className="flex items-center gap-1">
      <div className="flex">{stars}</div>
      {showValue && <span className="text-xs text-herb-700">({rating.toFixed(1)})</span>}
    </div>
  );
}
