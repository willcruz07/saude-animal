import { useCallback, useState } from 'react';

interface CepData {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

interface AddressData {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
}

export function useCep() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Função para buscar dados do CEP na ViaCEP
  const fetchCepData = useCallback(async (cep: string): Promise<CepData | null> => {
    try {
      setLoading(true);
      setError(null);

      // Remove caracteres não numéricos
      const cleanCep = cep.replace(/\D/g, '');

      if (cleanCep.length !== 8) {
        throw new Error('CEP deve ter 8 dígitos');
      }

      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);

      if (!response.ok) {
        throw new Error('Erro ao buscar CEP');
      }

      const data: CepData = await response.json();

      if (data.erro) {
        throw new Error('CEP não encontrado');
      }

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Função para buscar latitude e longitude usando OpenStreetMap Nominatim
  const fetchCoordinates = useCallback(
    async (address: string, city: string, state: string): Promise<{ lat: number; lng: number } | null> => {
      try {
        const query = `${address}, ${city}, ${state}, Brasil`;
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        );

        if (!response.ok) {
          return null;
        }

        const data = await response.json();

        if (data && data.length > 0) {
          return {
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          };
        }

        return null;
      } catch (err) {
        console.warn('Erro ao buscar coordenadas:', err);
        return null;
      }
    },
    [],
  );

  // Função principal que busca CEP e coordenadas
  const searchCep = useCallback(
    async (cep: string): Promise<AddressData | null> => {
      const cepData = await fetchCepData(cep);

      if (!cepData) {
        return null;
      }

      // Busca coordenadas se o endereço foi encontrado
      let coordinates: { lat: number; lng: number } | null = null;

      if (cepData.logradouro && cepData.localidade && cepData.uf) {
        coordinates = await fetchCoordinates(cepData.logradouro, cepData.localidade, cepData.uf);
      }

      return {
        street: cepData.logradouro || '',
        neighborhood: cepData.bairro || '',
        city: cepData.localidade || '',
        state: cepData.uf || '',
        complement: cepData.complemento || '',
        zipCode: cepData.cep || cep,
        latitude: coordinates?.lat,
        longitude: coordinates?.lng,
      };
    },
    [fetchCepData, fetchCoordinates],
  );

  return {
    searchCep,
    loading,
    error,
  };
}
