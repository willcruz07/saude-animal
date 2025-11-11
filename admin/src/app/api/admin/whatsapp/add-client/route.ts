// API para adicionar cliente WhatsApp via Meta Business Manager
import { NextRequest, NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';
import { MetaBusinessManagerService } from '@/services/meta/businessManager';

import { doc, setDoc, getDoc } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  try {
    const { companyId, nomeEmpresa, telefone, categoria } = await request.json();

    // Validações
    if (!companyId || !nomeEmpresa || !telefone) {
      return NextResponse.json(
        { success: false, error: 'Dados obrigatórios: companyId, nomeEmpresa, telefone' },
        { status: 400 },
      );
    }

    // Verificar se empresa existe
    const companyDoc = await getDoc(doc(dbFirestore, 'companies', companyId));
    if (!companyDoc.exists()) {
      return NextResponse.json({ success: false, error: 'Empresa não encontrada' }, { status: 404 });
    }

    console.log(`🔄 Iniciando configuração WhatsApp para ${nomeEmpresa} (${telefone})`);

    // 1. Adicionar número via Meta Business Manager
    const metaResult = await MetaBusinessManagerService.adicionarNumeroCliente({
      companyId,
      nomeEmpresa,
      telefone,
      categoria,
    });

    // 2. Salvar configuração no Firestore
    const whatsappConfig = {
      phoneNumber: telefone,
      displayName: nomeEmpresa,
      phoneNumberId: metaResult.phoneNumberId,
      accessToken: metaResult.accessToken,
      businessAccountId: metaResult.businessAccountId,

      // Configurações padrão
      isActive: true,
      isConfigured: true,
      isVerified: true,
      isManaged: true, // Indica que é gerenciado pelo ClickMenu

      // Dados da configuração
      createdAt: new Date(),
      updatedAt: new Date(),
      configuredBy: 'clickmenu_admin',

      // Status
      status: metaResult.status,
      lastSync: new Date(),
    };

    await setDoc(doc(dbFirestore, `companies/${companyId}/whatsapp-config`, 'main'), whatsappConfig);

    // 3. Configurações iniciais do bot (opcionais)
    const botConfig = {
      isActive: false, // Cliente pode ativar depois
      welcomeMessage: `Olá! Bem-vindo(a) à ${nomeEmpresa}! 😊\n\nComo posso ajudá-lo(a) hoje?`,
      transferToHuman: {
        keywords: ['atendente', 'humano', 'pessoa', 'falar com alguém'],
        message: 'Aguarde um momento, vou transferir você para um de nossos atendentes...',
      },
      businessHours: {
        enabled: false,
        timezone: 'America/Sao_Paulo',
        schedule: {
          monday: { open: '08:00', close: '18:00', isOpen: true },
          tuesday: { open: '08:00', close: '18:00', isOpen: true },
          wednesday: { open: '08:00', close: '18:00', isOpen: true },
          thursday: { open: '08:00', close: '18:00', isOpen: true },
          friday: { open: '08:00', close: '18:00', isOpen: true },
          saturday: { open: '08:00', close: '14:00', isOpen: false },
          sunday: { open: '08:00', close: '14:00', isOpen: false },
        },
        outsideHoursMessage:
          'No momento estamos fechados. Nosso horário de atendimento é de segunda a sexta, das 8h às 18h.',
      },
      menuOptions: [],
      keywords: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(dbFirestore, `companies/${companyId}/whatsapp-bot-config`, 'main'), botConfig);

    console.log(`✅ Cliente ${nomeEmpresa} configurado com sucesso!`);

    return NextResponse.json({
      success: true,
      data: {
        phoneNumberId: metaResult.phoneNumberId,
        phoneNumber: telefone,
        displayName: nomeEmpresa,
        status: metaResult.status,
        webhookUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/api/whatsapp/webhook`,
      },
    });
  } catch (error: any) {
    console.error('❌ Erro ao adicionar cliente WhatsApp:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 },
    );
  }
}
