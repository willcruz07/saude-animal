import { NextRequest, NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';

import { collection, getDocs, addDoc, query, orderBy, where } from 'firebase/firestore';

// API para buscar todas as empresas (GET) e criar nova empresa (POST)
export async function GET() {
  try {
    // TODO: Implementar autenticação e verificação de Super Admin
    // const user = await verifyAuth(request);
    // if (!user || user.role !== 'SUPER_ADMIN') {
    //   return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    // }

    // Buscar todas as empresas
    const companiesRef = collection(dbFirestore, 'companies');
    const q = query(companiesRef, orderBy('createdAt', 'desc'));
    const companiesSnapshot = await getDocs(q);

    const companies = await Promise.all(
      companiesSnapshot.docs.map(async (doc) => {
        const companyData = { id: doc.id, uid: doc.id, ...doc.data() } as any;

        // Buscar configuração WhatsApp da empresa (se existir)
        try {
          const whatsappConfigRef = collection(dbFirestore, `companies/${doc.id}/whatsapp-config`);
          const whatsappSnapshot = await getDocs(whatsappConfigRef);

          let whatsappStatus = 'disconnected';
          if (!whatsappSnapshot.empty) {
            const whatsappData = whatsappSnapshot.docs[0].data();
            if (whatsappData.isVerified && whatsappData.isActive) {
              whatsappStatus = 'connected';
            } else if (whatsappData.phoneNumberId && !whatsappData.isVerified) {
              whatsappStatus = 'pending';
            }
          }

          return {
            ...companyData,
            whatsappStatus,
            lastActivity: new Date(), // Simulado
            messageCount: Math.floor(Math.random() * 1000), // Simulado
            revenue: companyData?.plan === 'BASIC' ? 29.9 : companyData?.plan === 'PREMIUM' ? 79.9 : 0,
          };
        } catch (error) {
          console.error(`Erro ao buscar WhatsApp da empresa ${doc.id}:`, error);
          return {
            ...companyData,
            whatsappStatus: 'disconnected',
            lastActivity: new Date(),
            messageCount: 0,
            revenue: 0,
          };
        }
      }),
    );

    return NextResponse.json({
      success: true,
      companies,
    });
  } catch (error) {
    console.error('Erro ao buscar empresas:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // TODO: Implementar autenticação e verificação de Super Admin
    // const user = await verifyAuth(request);
    // if (!user || user.role !== 'SUPER_ADMIN') {
    //   return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    // }

    const companyData = await request.json();

    // Validações básicas
    if (!companyData.name || !companyData.email) {
      return NextResponse.json({ error: 'Nome e email são obrigatórios' }, { status: 400 });
    }

    // Verificar se email já existe
    const companiesRef = collection(dbFirestore, 'companies');
    const emailQuery = query(companiesRef, where('email', '==', companyData.email));
    const existingCompany = await getDocs(emailQuery);

    if (!existingCompany.empty) {
      return NextResponse.json({ error: 'Este email já está cadastrado' }, { status: 400 });
    }

    // Criar nova empresa
    const newCompany = {
      ...companyData,
      role: companyData.role || 'COMPANY',
      plan: companyData.plan || 'FREE',
      isActive: companyData.isActive !== undefined ? companyData.isActive : true,
      colors: {
        background: '#ffffff',
        fontText: '#333333',
        fontTitle: '#000000',
        lines: '#e5e5e5',
        primary: '#3b82f6',
        secondary: '#6b7280',
        contrast1: '#f3f4f6',
        contrast2: '#9ca3af',
      },
      socialNetwork: {
        facebook: '',
        instagram: '',
        twitter: '',
      },
      workDays: {
        sunday: { isOpen: false, start: '', end: '' },
        monday: { isOpen: true, start: '08:00', end: '18:00' },
        tuesday: { isOpen: true, start: '08:00', end: '18:00' },
        wednesday: { isOpen: true, start: '08:00', end: '18:00' },
        thursday: { isOpen: true, start: '08:00', end: '18:00' },
        friday: { isOpen: true, start: '08:00', end: '18:00' },
        saturday: { isOpen: false, start: '', end: '' },
      },
      address: {
        city: '',
        complement: '',
        mapLink: '',
        neighborhood: '',
        referencie: '',
        street: '',
        zipCode: '',
      },
      deliveryFee: [],
      paymentMethods: [],
      deliveryFeeByNeighborhood: false,
      logoURL: '',
      thumbnailURL: '',
      about: '',
      document: '',
      phone1: '',
      phone2: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = await addDoc(companiesRef, newCompany);

    console.log('Nova empresa criada:', docRef.id);

    return NextResponse.json({
      success: true,
      companyId: docRef.id,
      message: 'Empresa criada com sucesso',
    });
  } catch (error) {
    console.error('Erro ao criar empresa:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
