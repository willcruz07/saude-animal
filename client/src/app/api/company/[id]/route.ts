import { NextRequest, NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';

import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const companyId = params.id;

    if (!companyId) {
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
    }

    const companyDoc = await getDoc(doc(dbFirestore, 'companies', companyId));

    if (!companyDoc.exists()) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    const companyData = {
      id: companyDoc.id,
      ...companyDoc.data(),
    };

    const categoriesQuery = query(collection(dbFirestore, `companies/${companyId}/categories`));
    const categoriesSnapshot = await getDocs(categoriesQuery);
    const categories = categoriesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const productsQuery = query(
      collection(dbFirestore, `companies/${companyId}/products`),
      where('isActive', '==', true),
    );
    const productsSnapshot = await getDocs(productsQuery);
    const products = productsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({
      company: companyData,
      categories,
      products,
    });
  } catch (error) {
    console.error('Error fetching company data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
