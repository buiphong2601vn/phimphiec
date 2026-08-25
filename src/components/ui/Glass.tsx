'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'glass' | 'strong' | 'soft';
  specular?: boolean;
  children?: ReactNode;
}

export function GlassCard({ variant = 'glass', specular = false, className, children, ...rest }: GlassCardProps) {
  return (
    <motion.div
      className={cn(variant, specular && 'specular', 'rounded-2xl', className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
