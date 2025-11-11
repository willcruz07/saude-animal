import { NextRequest, NextResponse } from 'next/server';

import { dbFirestore } from '@/services/firebase/client-settings';

import { whatsappConfig } from '@/config/whatsapp';
import { findCompanyByPhoneNumberId } from '@/services/whatsapp/multitenantService';
import crypto from 'crypto';
import { doc, getDoc, collection, query, getDocs, addDoc, updateDoc, setDoc, where } from 'firebase/firestore';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    const verifyToken = whatsappConfig.verifyToken;

    if (mode === 'subscribe' && token === verifyToken) {
      console.log('✅ Webhook verificado com sucesso para ClickMenu Multi-Tenant');

      await logWebhookEvent('verification_success', {
        timestamp: new Date().toISOString(),
        mode,
        tokenValid: true,
      });

      return new Response(challenge);
    }

    console.error('❌ Token de verificação inválido:', { expected: verifyToken, received: token });

    await logWebhookEvent('verification_failed', {
      timestamp: new Date().toISOString(),
      mode,
      tokenValid: false,
      receivedToken: token?.substring(0, 10) + '...',
    });

    return NextResponse.json({ error: 'Token de verificação inválido' }, { status: 403 });
  } catch (error) {
    console.error('Erro na verificação do webhook:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let webhookId: string | null = null;

  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256');

    if (!signature || !(await verifyWebhookSignature(rawBody, signature))) {
      console.error('❌ Assinatura do webhook inválida');
      return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    webhookId = `whk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await logWebhookEvent('webhook_received', {
      webhookId,
      timestamp: new Date().toISOString(),
      object: body.object,
      entryCount: body.entry?.length || 0,
    });

    console.log(`🎯 [${webhookId}] Webhook recebido do WhatsApp Business API`);

    if (body.object !== 'whatsapp_business_account') {
      console.log(`⚠️ [${webhookId}] Objeto desconhecido: ${body.object}`);
      return NextResponse.json({ success: true }); // Meta requer 200 sempre
    }

    const { entry } = body;
    const processingPromises: Promise<void>[] = [];

    for (const item of entry) {
      const changes = item.changes || [];

      for (const change of changes) {
        if (change.field === 'messages') {
          const { messages, statuses, metadata } = change.value;
          const phoneNumberId = metadata?.phone_number_id;

          // Identificar a empresa pelo phoneNumberId
          const companyId = await findCompanyByPhoneNumberId(phoneNumberId);

          if (!companyId) {
            console.error(`❌ [${webhookId}] Empresa não encontrada para phoneNumberId: ${phoneNumberId}`);
            await logWebhookEvent('company_not_found', {
              webhookId,
              phoneNumberId,
              timestamp: new Date().toISOString(),
            });
            continue;
          }

          console.log(`✅ [${webhookId}] Roteando para empresa: ${companyId}`);

          if (messages) {
            for (const message of messages) {
              processingPromises.push(processIncomingMessage(message, change.value, companyId, webhookId));
            }
          }

          if (statuses) {
            for (const status of statuses) {
              processingPromises.push(processMessageStatus(status, companyId, webhookId));
            }
          }
        }
      }
    }

    await Promise.allSettled(processingPromises);

    const processingTime = Date.now() - startTime;
    console.log(`⚡ [${webhookId}] Processamento concluído em ${processingTime}ms`);

    await logWebhookEvent('webhook_processed', {
      webhookId,
      processingTime,
      timestamp: new Date().toISOString(),
      messagesProcessed: processingPromises.length,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error(`💥 [${webhookId}] Erro ao processar webhook:`, error);

    await logWebhookEvent('webhook_error', {
      webhookId,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      processingTime,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true }); // Meta sempre requer 200
  }
}

async function findCompanyByPhoneNumberId(phoneNumberId: string): Promise<string | null> {
  try {
    if (!phoneNumberId) return null;

    const companiesRef = collection(dbFirestore, 'companies');
    const q = query(companiesRef);
    const querySnapshot = await getDocs(q);

    for (const companyDoc of querySnapshot.docs) {
      const companyId = companyDoc.id;
      const whatsappConfigDoc = await getDoc(doc(dbFirestore, `companies/${companyId}/whatsapp-config`, 'main'));

      if (whatsappConfigDoc.exists()) {
        const config = whatsappConfigDoc.data();
        if (config.phoneNumberId === phoneNumberId && config.isActive) {
          return companyId;
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Erro ao buscar empresa por phoneNumberId:', error);
    return null;
  }
}

async function processIncomingMessage(message: any, value: any, companyId: string, webhookId: string): Promise<void> {
  try {
    console.log(`📨 [${webhookId}] Processando mensagem para empresa ${companyId}:`, {
      from: message.from,
      text: message.text?.body,
      type: message.type,
      timestamp: message.timestamp,
    });

    const messageData = {
      id: message.id,
      conversationId: `${companyId}_${message.from}`,
      from: message.from,
      to: value.metadata?.display_phone_number || '',
      body: message.text?.body || '',
      type: message.type || 'text',
      timestamp: parseInt(message.timestamp) * 1000,
      status: 'received',
      isFromBot: false,
      mediaUrl: message.image?.link || message.document?.link || message.audio?.link,
      companyId,
      createdAt: new Date(),
      updatedAt: new Date(),
      webhookId,
    };

    await addDoc(collection(dbFirestore, `companies/${companyId}/whatsapp-messages`), messageData);

    const conversationRef = doc(dbFirestore, `companies/${companyId}/whatsapp-conversations`, `${message.from}`);

    await setDoc(
      conversationRef,
      {
        id: `${companyId}_${message.from}`,
        contact: {
          id: message.from,
          phone: message.from,
          name: value.contacts?.[0]?.profile?.name || `Cliente ${message.from.slice(-4)}`,
          profilePicture: value.contacts?.[0]?.profile?.picture || null,
          isBlocked: false,
          tags: [],
        },
        lastMessage: messageData,
        unreadCount: 1, // Incrementar após
        status: 'active',
        companyId,
        updatedAt: new Date(),
        createdAt: new Date(),
      },
      { merge: true },
    );

    const botConfigDoc = await getDoc(doc(dbFirestore, `companies/${companyId}/whatsapp-bot-config`, 'main'));

    if (botConfigDoc.exists()) {
      const botConfig = botConfigDoc.data();
      if (botConfig.isActive) {
        await processBotResponse(message, botConfig, companyId, webhookId);
      }
    }

    await logWebhookEvent('message_processed', {
      webhookId,
      companyId,
      messageId: message.id,
      from: message.from,
      type: message.type,
      timestamp: new Date().toISOString(),
    });

    console.log(`✅ [${webhookId}] Mensagem processada com sucesso para empresa ${companyId}`);
  } catch (error) {
    console.error(`❌ [${webhookId}] Erro ao processar mensagem:`, error);

    await logWebhookEvent('message_processing_error', {
      webhookId,
      companyId,
      messageId: message.id,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString(),
    });
  }
}

async function processMessageStatus(status: any, companyId: string, webhookId: string): Promise<void> {
  try {
    console.log(`📊 [${webhookId}] Processando status para empresa ${companyId}:`, {
      id: status.id,
      status: status.status,
      timestamp: status.timestamp,
      recipient_id: status.recipient_id,
    });

    const messagesRef = collection(dbFirestore, `companies/${companyId}/whatsapp-messages`);
    const q = query(messagesRef, where('id', '==', status.id));
    const querySnapshot = await getDocs(q);

    for (const messageDoc of querySnapshot.docs) {
      await updateDoc(messageDoc.ref, {
        status: status.status,
        updatedAt: new Date(),
      });
    }

    await logWebhookEvent('status_processed', {
      webhookId,
      companyId,
      messageId: status.id,
      status: status.status,
      timestamp: new Date().toISOString(),
    });

    console.log(`✅ [${webhookId}] Status processado para empresa ${companyId}`);
  } catch (error) {
    console.error(`❌ [${webhookId}] Erro ao processar status:`, error);

    await logWebhookEvent('status_processing_error', {
      webhookId,
      companyId,
      messageId: status.id,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
      timestamp: new Date().toISOString(),
    });
  }
}

async function processBotResponse(message: any, botConfig: any, companyId: string, webhookId: string): Promise<void> {
  try {
    if (!message.text?.body) return; // Só processar mensagens de texto

    const messageText = message.text.body.toLowerCase().trim();

    if (botConfig.businessHours?.enabled) {
      const now = new Date();
      const currentHour = now.getHours();
      const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'short' });

      const daySchedule = botConfig.businessHours.schedule[dayOfWeek];
      if (!daySchedule?.isOpen) {
        await sendBotMessage(message.from, botConfig.businessHours.outsideHoursMessage, companyId);
        return;
      }

      const openHour = parseInt(daySchedule.open.split(':')[0]);
      const closeHour = parseInt(daySchedule.close.split(':')[0]);

      if (currentHour < openHour || currentHour >= closeHour) {
        await sendBotMessage(message.from, botConfig.businessHours.outsideHoursMessage, companyId);
        return;
      }
    }

    const transferKeywords = botConfig.transferToHuman?.keywords || [];
    if (transferKeywords.some((keyword: string) => messageText.includes(keyword.toLowerCase()))) {
      await sendBotMessage(message.from, botConfig.transferToHuman.message, companyId);

      const conversationRef = doc(dbFirestore, `companies/${companyId}/whatsapp-conversations`, `${message.from}`);

      await updateDoc(conversationRef, {
        status: 'waiting',
        needsHumanTransfer: true,
        updatedAt: new Date(),
      });

      return;
    }

    const matchedKeyword = botConfig.keywords?.find((k: any) => messageText.includes(k.keyword.toLowerCase()));

    if (matchedKeyword) {
      await sendBotMessage(message.from, matchedKeyword.response, companyId);
      return;
    }

    const menuOption = botConfig.menuOptions?.find(
      (option: any) => messageText === option.option.toLowerCase() || messageText === option.option,
    );

    if (menuOption) {
      await sendBotMessage(message.from, menuOption.response, companyId);

      if (menuOption.type === 'transfer_human') {
        const conversationRef = doc(dbFirestore, `companies/${companyId}/whatsapp-conversations`, `${message.from}`);

        await updateDoc(conversationRef, {
          status: 'waiting',
          needsHumanTransfer: true,
          updatedAt: new Date(),
        });
      }

      return;
    }

    if (botConfig.welcomeMessage) {
      await sendBotMessage(message.from, botConfig.welcomeMessage, companyId);
    }
  } catch (error) {
    console.error(`❌ [${webhookId}] Erro ao processar bot:`, error);
  }
}

async function sendBotMessage(to: string, message: string, companyId: string): Promise<void> {
  try {
    const response = await fetch(`${whatsappConfig.webhookBaseUrl}/api/whatsapp/send-message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        message,
        type: 'text',
        companyId,
        isFromBot: true,
      }),
    });

    if (!response.ok) {
      console.error('Erro ao enviar mensagem do bot:', await response.text());
    }
  } catch (error) {
    console.error('Erro ao enviar mensagem do bot:', error);
  }
}

async function verifyWebhookSignature(rawBody: string, signature: string): Promise<boolean> {
  try {
    const appSecret = whatsappConfig.appSecret;

    if (!appSecret) {
      console.error('WHATSAPP_APP_SECRET não configurado no ambiente');
      return false;
    }

    const expectedSignature = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

    const signatureBuffer = Buffer.from(signature, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    return signatureBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(signatureBuffer, expectedBuffer);
  } catch (error) {
    console.error('Erro ao verificar assinatura:', error);
    return false;
  }
}


async function logWebhookEvent(eventType: string, data: any): Promise<void> {
  try {
    await addDoc(collection(dbFirestore, 'whatsapp-webhook-logs'), {
      eventType,
      data,
      timestamp: new Date(),
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Erro ao salvar log do webhook:', error);
  }
}
