import { MessageSquareHeart } from 'lucide-react';
import { cn } from '@/lib/utils';

const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center gap-2 font-semibold", className)}>
      <MessageSquareHeart className="h-6 w-6 text-primary" />
      <span className="text-lg">Coaching AI</span>
    </div>
  );
};

export default Logo;
