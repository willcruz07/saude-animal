import { NextRequest, NextResponse } from 'next/server';

import firebaseAdmin from '@/services/firebase/server-settings';

import { FIREBASE } from '@/paths';
import { Timestamp } from 'firebase-admin/firestore';

export async function POST(request: NextRequest) {
  const bodyData = await request.json();
  try {
    const {
      name,
      email,
      phone,
      password,
      plan = 'FREE',
      role = 'COMPANY',
      isActive = true,
      about,
      document = '',
      phone1,
      phone2 = '',
      colors,
      logoURL = '',
      thumbnailURL = '',
      socialNetwork,
      workDays,
      address,
      deliveryFee = [],
      paymentMethods = [],
      deliveryFeeByNeighborhood = false,
    } = bodyData;

    if (!name || !email || !phone || !password) {
      return NextResponse.json({ error: 'Nome, email, telefone e senha são obrigatórios' }, { status: 400 });
    }

    const authAdmin = firebaseAdmin.auth();
    const firestoreAdmin = firebaseAdmin.firestore();

    if (!authAdmin || !firestoreAdmin) {
      return NextResponse.json(
        { error: 'Firebase Admin not initialized. Check environment variables.' },
        { status: 500 },
      );
    }

    // Criar usuário no Firebase Auth
    const authUser = await authAdmin.createUser({
      email: email,
      displayName: name,
      password: password,
    });

    // Criar documento da empresa no Firestore
    const docCompanyRef = firestoreAdmin.collection(FIREBASE.COLLECTIONS.COMPANIES).doc();
    await docCompanyRef.set({
      uid: docCompanyRef.id,
      name,
      email,
      phone,
      phone1: phone1 || phone,
      phone2,
      about: about || `Empresa ${name}`,
      document,
      isActive,
      role,
      plan,
      colors: colors || {
        background: '#ffffff',
        lines: '#e5e7eb',
        fontTitle: '#1f2937',
        fontText: '#374151',
        primary: '#3b82f6',
        secondary: '#6366f1',
        contrast1: '#f3f4f6',
        contrast2: '#f9fafb',
      },
      logoURL,
      thumbnailURL,
      socialNetwork: socialNetwork || {
        facebook: '',
        instagram: '',
        twitter: '',
      },
      workDays: workDays || {
        sunday: { isOpen: false, start: '', end: '' },
        monday: { isOpen: true, start: '08:00', end: '18:00' },
        tuesday: { isOpen: true, start: '08:00', end: '18:00' },
        wednesday: { isOpen: true, start: '08:00', end: '18:00' },
        thursday: { isOpen: true, start: '08:00', end: '18:00' },
        friday: { isOpen: true, start: '08:00', end: '18:00' },
        saturday: { isOpen: true, start: '08:00', end: '18:00' },
      },
      address: address || {
        city: '',
        complement: '',
        mapLink: '',
        neighborhood: '',
        referencie: '',
        street: '',
        zipCode: '',
      },
      deliveryFee,
      paymentMethods,
      deliveryFeeByNeighborhood,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    // Criar documento do usuário no Firestore
    await firestoreAdmin.collection(FIREBASE.COLLECTIONS.USERS).doc(authUser.uid).set({
      uid: authUser.uid,
      companyRef: docCompanyRef,
      email,
      name,
      role,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return NextResponse.json({
      success: true,
      message: 'Empresa e usuário criados com sucesso',
      companyId: docCompanyRef.id,
      userId: authUser.uid,
    });
  } catch (error) {
    console.error('Erro ao criar empresa:', error);
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 },
    );
  }
}
