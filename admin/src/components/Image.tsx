import { HTMLAttributes, useState } from 'react';

import { Dialog, DialogContent } from './ui/dialog';

type TImageElement = Pick<HTMLAttributes<HTMLImageElement>, 'className'>;

interface IProps extends TImageElement {
  src?: string;
  alt?: string;
  classNameModal?: string;
}

export function Image({ alt, className, classNameModal, src }: IProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <img onClick={() => setShowModal(true)} src={src} alt={alt} className={`cursor-pointer ${className}`} />

      <Dialog modal open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-fit border-none bg-transparent p-0">
          <img onClick={() => setShowModal(false)} src={src} alt={alt} className={classNameModal} />
        </DialogContent>
      </Dialog>
    </>
  );
}
