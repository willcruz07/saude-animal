import { useCallback, useEffect, useState } from 'react';

import { firebaseStorage, firebaseStorageRef } from '@/services/firebase/client-settings';

import { useAuth } from '@/store/useAuth';
import { deleteObject, getDownloadURL, uploadBytesResumable } from 'firebase/storage';

interface IStorageProps {
  fileName: string;
  fileCategory: string;
}

interface IStorage {
  loading: boolean;
  transferred: number;
  url: string;
  setStorage(blob: Blob): void;
  deleteStorage(): Promise<void>;
  error: string | null;
}

export const useFirebaseStorage = ({ fileCategory, fileName }: IStorageProps): IStorage => {
  const { currentUser } = useAuth();

  const [loading, setLoading] = useState<boolean>(false);
  const [transferred, setTransferred] = useState<number>(0);
  const [url, setUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInitialState();
  }, []);

  const setInitialState = () => {
    setTransferred(0);
    setUrl('');
    setError(null);
  };

  const handleDeleteStorage = useCallback(async () => {
    setLoading(true);
    const reference = firebaseStorageRef(firebaseStorage, `${currentUser?.uid}/${fileCategory}/${fileName}`);
    await deleteObject(reference)
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  }, [currentUser, fileCategory, fileName]);

  const setStorage = useCallback(
    (blob: Blob) => {
      setInitialState();

      setLoading(true);

      const reference = firebaseStorageRef(firebaseStorage, `${currentUser?.uid}/${fileCategory}/${fileName}`);
      const uploadTask = uploadBytesResumable(reference, blob);

      uploadTask.then(() => {
        getDownloadURL(reference)
          .then((url) => {
            setUrl(url);
            setLoading(false);
          })
          .catch(() => {
            setError('Não foi possível obter a URL do arquivo');
            setLoading(false);
          });
      });

      uploadTask.catch((error) => {
        setError(error.message);
        setLoading(false);
      });
    },
    [currentUser, fileCategory, fileName],
  );

  return {
    loading,
    deleteStorage: handleDeleteStorage,
    transferred,
    setStorage,
    url,
    error,
  };
};
