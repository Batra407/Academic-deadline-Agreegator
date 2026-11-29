import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className, children, title, description, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
      <DialogPrimitive.Content
        className={cn(
          'fixed z-50 bg-[#131318] border border-white/[0.08] p-6 shadow-2xl overflow-y-auto focus:outline-none',
          // Mobile bottom sheet (<640px), centered modal on >=640px
          'inset-x-0 bottom-0 max-h-[88vh] rounded-t-[16px]',
          'sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[94vw] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[16px] sm:max-h-[90vh]',
          className
        )}
        {...props}
      >
        {(title || description) && (
          <div className="flex items-start justify-between pb-4 mb-4 border-b border-white/[0.06]">
            <div>
              {title && (
                <DialogPrimitive.Title className="text-base font-display font-semibold text-[#F5F5F5]">
                  {title}
                </DialogPrimitive.Title>
              )}
              {description && (
                <DialogPrimitive.Description className="text-xs text-[#92949C] mt-0.5">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="w-8 h-8 rounded-[8px] bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-[#92949C] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </DialogPrimitive.Close>
          </div>
        )}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
