import { NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';

import { collection, getDocs } from 'firebase/firestore';

// API para buscar estatísticas da plataforma (apenas Super Admin)
export async function GET() {
  try {
    // TODO: Implementar autenticação e verificação de Super Admin
    // const user = await verifyAuth(request);
    // if (!user || user.role !== 'SUPER_ADMIN') {
    //   return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
    // }

    // Buscar todas as empresas
    const companiesRef = collection(dbFirestore, 'companies');
    const companiesSnapshot = await getDocs(companiesRef);
    const companies = companiesSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as any;

    // Calcular estatísticas básicas
    const totalCompanies = companies.length;
    const activeCompanies = companies.filter((company: any) => company.isActive).length;

    // Contagem por planos
    const planDistribution = {
      free: companies.filter((company: any) => company.plan === 'FREE' || !company.plan).length,
      basic: companies.filter((company: any) => company.plan === 'BASIC').length,
      premium: companies.filter((company: any) => company.plan === 'PREMIUM').length,
    };

    // Simulação de outras métricas (em produção, seria necessário implementar coleta real)
    const stats = {
      totalCompanies,
      activeCompanies,
      totalUsers: Math.floor(totalCompanies * 1.5), // Estimativa
      whatsappConnections: Math.floor(activeCompanies * 0.7), // 70% das empresas ativas
      totalMessages: Math.floor(Math.random() * 10000) + 5000, // Simulado
      totalRevenue: planDistribution.basic * 29.9 + planDistribution.premium * 79.9,
      monthlyGrowth: Math.floor(Math.random() * 20) + 5, // Simulado entre 5-25%
      planDistribution,
    };

    console.log('Estatísticas da plataforma calculadas:', stats);

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas da plataforma:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}
