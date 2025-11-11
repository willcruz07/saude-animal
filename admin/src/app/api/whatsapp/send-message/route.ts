import { NextRequest, NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';
import { checkRateLimit } from '@/services/whatsapp/rateLimiting';
import { sendText } from '@/services/whatsapp/sendMessage';

import { doc, getDoc, addDoc, collection, updateDoc } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let requestId: string | null = null;

  try {
    const body = await request.json();
    requestId = `snd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    console.log(`📤 [${requestId}] Nova solicitação de envio de mensagem:`, {
      to: body.to,
      companyId: body.companyId,
      type: body.type,
      isFromBot: body.isFromBot || false,
    });

    // Validar parâmetros obrigatórios
    const { to, message, type = 'text', companyId, isFromBot = false } = body;

    if (!to || !message || !companyId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Parâmetros obrigatórios: to, message, companyId',
        },
        { status: 400 },
      );
    }

    // Validar formato do número de telefone
    const phoneRegex = /^\+?\d{10,15}$/;
    if (!phoneRegex.test(to.replace(/\s/g, ''))) {
      return NextResponse.json(
        {
          success: false,
          error: 'Formato de telefone inválido. Use formato internacional (+5511999999999)',
        },
        { status: 400 },
      );
    }

    // Buscar configuração do WhatsApp da empresa
    const whatsappConfigDoc = await getDoc(doc(dbFirestore, `companies/${companyId}/whatsapp-config`, 'main'));

    if (!whatsappConfigDoc.exists()) {
      console.error(`❌ [${requestId}] Configuração WhatsApp não encontrada para empresa: ${companyId}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Configuração do WhatsApp não encontrada para esta empresa',
        },
        { status: 404 },
      );
    }

    const whatsappConfig = whatsappConfigDoc.data();

    // Validar se a configuração está ativa
    if (!whatsappConfig.isActive) {
      console.error(`❌ [${requestId}] WhatsApp inativo para empresa: ${companyId}`);
      return NextResponse.json(
        {
          success: false,
          error: 'WhatsApp não está ativo para esta empresa',
        },
        { status: 403 },
      );
    }

    // Validar se tem as credenciais necessárias
    if (!whatsappConfig.phoneNumberId || !whatsappConfig.accessToken) {
      console.error(`❌ [${requestId}] Credenciais WhatsApp incompletas para empresa: ${companyId}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Configuração do WhatsApp incompleta. Verifique phoneNumberId e accessToken',
        },
        { status: 400 },
      );
    }

    console.log(`✅ [${requestId}] Configuração válida encontrada para empresa: ${companyId}`);

    // Verificar rate limit da empresa
    const rateLimitCheck = await checkRateLimit(companyId);
    if (!rateLimitCheck.allowed) {
      console.error(`🚫 [${requestId}] Rate limit atingido para empresa: ${companyId}`);
      return NextResponse.json(
        {
          success: false,
          error: rateLimitCheck.reason || 'Limite de mensagens atingido',
          requestId: requestId,
        },
        { status: 429 },
      );
    }

    // Limpar número de telefone (remover espaços e caracteres especiais, manter apenas dígitos e +)
    const cleanPhone = to.replace(/[^\d+]/g, '');

    // Enviar mensagem via API da Meta
    try {
      const sendResult = await sendText({
        phoneNumberId: whatsappConfig.phoneNumberId,
        accessToken: whatsappConfig.accessToken,
        to: cleanPhone,
        body: message,
      });

      console.log(`📱 [${requestId}] Mensagem enviada via API Meta:`, {
        to: cleanPhone,
        messageId: sendResult.messageId,
      });

      // Salvar mensagem no banco de dados
      const messageData = {
        id: sendResult.messageId,
        conversationId: `${companyId}_${cleanPhone}`,
        from: whatsappConfig.phoneNumberId,
        to: cleanPhone,
        body: message,
        type: type,
        timestamp: Date.now(),
        status: 'sent',
        isFromBot: isFromBot,
        companyId: companyId,
        createdAt: new Date(),
        updatedAt: new Date(),
        requestId: requestId,
      };

      // Salvar na coleção de mensagens da empresa
      await addDoc(collection(dbFirestore, `companies/${companyId}/whatsapp-messages`), messageData);

      // Atualizar/Criar conversa
      const conversationRef = doc(dbFirestore, `companies/${companyId}/whatsapp-conversations`, `${cleanPhone}`);

      await updateDoc(conversationRef, {
        lastMessage: messageData,
        updatedAt: new Date(),
      });

      // Log de auditoria de sucesso
      await logSendEvent('message_sent_success', {
        requestId,
        companyId,
        to: cleanPhone,
        messageId: sendResult.messageId,
        type: type,
        isFromBot: isFromBot,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - startTime,
      });

      console.log(`✅ [${requestId}] Mensagem processada com sucesso em ${Date.now() - startTime}ms`);

      return NextResponse.json({
        success: true,
        messageId: sendResult.messageId,
        to: cleanPhone,
        requestId: requestId,
      });
    } catch (apiError: any) {
      console.error(`💥 [${requestId}] Erro na API da Meta:`, apiError);

      // Log específico para erros da API Meta
      await logSendEvent('meta_api_error', {
        requestId,
        companyId,
        to: cleanPhone,
        error: apiError.message || 'Erro desconhecido da API Meta',
        errorCode: apiError.code,
        errorSubcode: apiError.subcode,
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - startTime,
      });

      // Determinar mensagem de erro baseada no tipo de erro da Meta
      let errorMessage = 'Erro ao enviar mensagem via WhatsApp';

      if (apiError.message?.includes('Invalid phone number')) {
        errorMessage = 'Número de telefone inválido';
      } else if (apiError.message?.includes('Rate limit')) {
        errorMessage = 'Limite de mensagens atingido. Tente novamente em alguns minutos';
      } else if (apiError.message?.includes('Access token')) {
        errorMessage = 'Token de acesso inválido. Verifique a configuração do WhatsApp';
      } else if (apiError.message?.includes('Phone number not registered')) {
        errorMessage = 'Número de telefone não registrado no WhatsApp Business';
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          details: process.env.NODE_ENV === 'development' ? apiError.message : undefined,
          requestId: requestId,
        },
        { status: 400 },
      );
    }
  } catch (error: any) {
    const processingTime = Date.now() - startTime;
    console.error(`💥 [${requestId}] Erro geral ao processar envio:`, error);

    // Log de erro geral
    await logSendEvent('send_message_error', {
      requestId,
      error: error.message || 'Erro desconhecido',
      timestamp: new Date().toISOString(),
      processingTime,
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
        requestId: requestId,
      },
      { status: 500 },
    );
  }
}

// Log de eventos de envio para auditoria
async function logSendEvent(eventType: string, data: any): Promise<void> {
  try {
    await addDoc(collection(dbFirestore, 'whatsapp-send-logs'), {
      eventType,
      data,
      timestamp: new Date(),
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Erro ao salvar log de envio:', error);
  }
}
