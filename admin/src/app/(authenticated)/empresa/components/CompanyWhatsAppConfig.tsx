'use client';

import React, { useState, useEffect } from 'react';

import { Input } from '@/components/Input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

import { formattedPhone } from '@/lib/utils';

import { useAuth } from '@/store/useAuth';
import {
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Settings,
  Send,
  Bot,
  RefreshCw,
  Copy,
  ExternalLink,
} from 'lucide-react';

interface WhatsAppConfig {
  id?: string;
  companyId: string;
  phoneNumber: string;
  displayName: string;
  isActive: boolean;
  isVerified: boolean;
  needsVerification?: boolean;
  qualityRating?: string;
  verifiedName?: string;
  verifiedAt?: any;
  createdAt?: any;
  updatedAt?: any;
}

interface BotConfig {
  isActive: boolean;
  welcomeMessage: string;
  businessHours: {
    enabled: boolean;
    outsideHoursMessage: string;
  };
  transferToHuman: {
    keywords: string[];
    message: string;
  };
}

export function CompanyWhatsAppConfig() {
  const { currentUser } = useAuth();
  const { toast } = useToast();

  const [config, setConfig] = useState<WhatsAppConfig | null>(null);
  const [botConfig, setBotConfig] = useState<BotConfig>({
    isActive: false,
    welcomeMessage: 'Olá! 👋 Bem-vindo ao nosso WhatsApp Business. Como posso ajudá-lo hoje?',
    businessHours: {
      enabled: false,
      outsideHoursMessage:
        'Obrigado por entrar em contato! No momento estamos fora do horário de atendimento. Retornaremos em breve.',
    },
    transferToHuman: {
      keywords: ['falar com atendente', 'humano', 'pessoa'],
      message: 'Entendi! Vou transferir você para um de nossos atendentes. Aguarde um momento.',
    },
  });

  const [loading, setLoading] = useState(false);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showBotModal, setShowBotModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [testMessage, setTestMessage] = useState('Olá! Esta é uma mensagem de teste do nosso WhatsApp Business. 🚀');

  useEffect(() => {
    if (currentUser?.companyRef?.id) {
      loadWhatsAppConfig();
    }
  }, [currentUser]);

  const loadWhatsAppConfig = async () => {
    if (!currentUser?.companyRef?.id) return;

    try {
      const response = await fetch(`/api/whatsapp/manage-company?companyId=${currentUser.companyRef.id}`);
      const result = await response.json();

      if (result.success && result.config) {
        setConfig(result.config);
      }
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
    }
  };

  const handleSetupWhatsApp = async () => {
    if (!currentUser?.companyRef?.id || !phoneNumber) return;

    setLoading(true);
    try {
      const response = await fetch('/api/whatsapp/manage-company', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: currentUser.companyRef.id,
          phoneNumber: phoneNumber,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: '✅ WhatsApp Configurado!',
          description: result.message,
        });

        setShowSetupModal(false);
        await loadWhatsAppConfig();
      } else {
        toast({
          title: '❌ Erro na Configuração',
          description: result.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Erro',
        description: 'Erro ao configurar WhatsApp',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!currentUser?.companyRef?.id || !verificationCode || !config) return;

    setLoading(true);
    try {
      const response = await fetch('/api/whatsapp/verify-phone-number', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: currentUser.companyRef.id,
          phoneNumberId: config.id, // Usar o ID da configuração
          verificationCode: verificationCode,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: '🎉 Número Verificado!',
          description: result.message,
        });

        setVerificationCode('');
        await loadWhatsAppConfig();
      } else {
        toast({
          title: '❌ Código Inválido',
          description: result.details || result.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Erro',
        description: 'Erro ao verificar código',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestNewCode = async () => {
    if (!currentUser?.companyRef?.id || !config) return;

    setLoading(true);
    try {
      const response = await fetch('/api/whatsapp/verify-phone-number', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: currentUser.companyRef.id,
          phoneNumberId: config.id,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: '📱 Código Reenviado',
          description: result.message,
        });
      } else {
        toast({
          title: '❌ Erro',
          description: result.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Erro',
        description: 'Erro ao solicitar novo código',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestMessage = async () => {
    if (!currentUser?.companyRef?.id || !testPhoneNumber || !testMessage) return;

    setLoading(true);
    try {
      const response = await fetch('/api/whatsapp/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: currentUser.companyRef.id,
          to: testPhoneNumber,
          message: testMessage,
          type: 'text',
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: '🚀 Mensagem Enviada!',
          description: 'Mensagem de teste enviada com sucesso',
        });
        setShowTestModal(false);
      } else {
        toast({
          title: '❌ Erro no Envio',
          description: result.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Erro',
        description: 'Erro ao enviar mensagem',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: '📋 Copiado!',
      description: 'Texto copiado para a área de transferência',
    });
  };

  const getStatusBadge = () => {
    if (!config) {
      return (
        <Badge variant="outline" className="bg-gray-50">
          Não Configurado
        </Badge>
      );
    }

    if (!config.isVerified) {
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
          Aguardando Verificação
        </Badge>
      );
    }

    if (!config.isActive) {
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700">
          Inativo
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="bg-green-50 text-green-700">
        Ativo
      </Badge>
    );
  };

  const getQualityRatingBadge = (rating?: string) => {
    const colors = {
      GREEN: 'bg-green-50 text-green-700',
      YELLOW: 'bg-yellow-50 text-yellow-700',
      RED: 'bg-red-50 text-red-700',
      UNKNOWN: 'bg-gray-50 text-gray-700',
    };

    return (
      <Badge variant="outline" className={colors[rating as keyof typeof colors] || colors.UNKNOWN}>
        {rating || 'UNKNOWN'}
      </Badge>
    );
  };

  return (
    <>
      <div className="space-y-6">
        {/* Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              WhatsApp Business
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {!config ? (
                <div className="py-8 text-center">
                  <MessageSquare className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-medium">WhatsApp não configurado</h3>
                  <p className="mb-4 text-muted-foreground">
                    Configure seu número do WhatsApp Business para começar a se comunicar com seus clientes.
                  </p>
                  <Button onClick={() => setShowSetupModal(true)}>
                    <Settings className="mr-2 h-4 w-4" />
                    Configurar WhatsApp
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-medium">Status:</span>
                        {getStatusBadge()}
                      </div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-medium">Número:</span>
                        <span className="font-mono">{config.phoneNumber}</span>
                        <Button variant="ghost" size="sm" onClick={() => copyToClipboard(config.phoneNumber)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      {config.qualityRating && (
                        <div className="mb-1 flex items-center gap-2">
                          <span className="font-medium">Qualidade:</span>
                          {getQualityRatingBadge(config.qualityRating)}
                        </div>
                      )}
                    </div>

                    {config.isVerified ? (
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    ) : (
                      <AlertCircle className="h-8 w-8 text-yellow-500" />
                    )}
                  </div>

                  {!config.isVerified && (
                    <div className="rounded-lg bg-yellow-50 p-4">
                      <h4 className="mb-2 font-medium text-yellow-900">📱 Verificação Pendente</h4>
                      <p className="mb-3 text-sm text-yellow-800">
                        Um código de verificação foi enviado para {config.phoneNumber}. Insira o código para ativar o
                        WhatsApp Business.
                      </p>

                      <div className="flex gap-2">
                        <Input
                          label="Código de verificação"
                          placeholder="Código de verificação"
                          value={verificationCode}
                          onChange={setVerificationCode}
                          className="max-w-xs"
                        />
                        <Button onClick={handleVerifyCode} disabled={loading || !verificationCode}>
                          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Verificar'}
                        </Button>
                        <Button variant="outline" onClick={handleRequestNewCode} disabled={loading}>
                          Reenviar SMS
                        </Button>
                      </div>
                    </div>
                  )}

                  {config.isVerified && (
                    <div className="flex gap-2">
                      <Button onClick={() => setShowTestModal(true)}>
                        <Send className="mr-2 h-4 w-4" />
                        Testar Envio
                      </Button>
                      <Button variant="outline" onClick={() => setShowBotModal(true)}>
                        <Bot className="mr-2 h-4 w-4" />
                        Configurar Bot
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Informações Técnicas */}
        {config && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ExternalLink className="h-5 w-5" />
                Informações Técnicas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label className="text-sm font-medium">Nome de Exibição</Label>
                  <p className="text-sm text-muted-foreground">{config.displayName}</p>
                </div>

                {config.verifiedName && (
                  <div>
                    <Label className="text-sm font-medium">Nome Verificado</Label>
                    <p className="text-sm text-muted-foreground">{config.verifiedName}</p>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium">Configurado em</Label>
                  <p className="text-sm text-muted-foreground">
                    {config.createdAt ? new Date(config.createdAt.seconds * 1000).toLocaleString('pt-BR') : 'N/A'}
                  </p>
                </div>

                {config.verifiedAt && (
                  <div>
                    <Label className="text-sm font-medium">Verificado em</Label>
                    <p className="text-sm text-muted-foreground">
                      {new Date(config.verifiedAt.seconds * 1000).toLocaleString('pt-BR')}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 rounded-lg bg-blue-50 p-3">
                <p className="text-xs text-blue-800">
                  💡 <strong>Arquitetura Multi-Tenant:</strong> Seu número está configurado na conta global do
                  ClickMenu. Todas as mensagens são roteadas automaticamente para sua empresa.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal de Configuração Inicial */}
      <Dialog open={showSetupModal} onOpenChange={setShowSetupModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configurar WhatsApp Business</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <h4 className="mb-2 font-medium text-blue-900">📋 Antes de começar:</h4>
              <ul className="space-y-1 text-sm text-blue-800">
                <li>• Tenha seu número de celular em mãos</li>
                <li>• O número deve estar ativo e receber SMS</li>
                <li>• Não pode estar sendo usado em outro WhatsApp Business</li>
                <li>• Após configurar, você receberá um SMS com código de verificação</li>
              </ul>
            </div>

            <div>
              <Input
                label="Número do WhatsApp"
                placeholder="(11) 99999-9999"
                value={formattedPhone(phoneNumber)}
                onChange={setPhoneNumber}
              />
              <p className="mt-1 text-xs text-muted-foreground">Inclua o DDD. Ex: (21) 99999-9999</p>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setShowSetupModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSetupWhatsApp} disabled={loading || !phoneNumber}>
                {loading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : ''}
                Configurar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Teste */}
      <Dialog open={showTestModal} onOpenChange={setShowTestModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Testar Envio de Mensagem</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              {/* <Label htmlFor="testPhoneNumber">Número de Teste</Label> */}
              <Input
                // id="testPhoneNumber"
                placeholder="(11) 99999-9999"
                label="Número de Teste"
                value={formattedPhone(testPhoneNumber)}
                onChange={setTestPhoneNumber}
              />
            </div>

            <div>
              <Label htmlFor="testMessage">Mensagem</Label>
              <Textarea
                id="testMessage"
                placeholder="Digite sua mensagem de teste..."
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setShowTestModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleTestMessage} disabled={loading || !testPhoneNumber || !testMessage}>
                {loading ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Enviar Teste
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Configuração do Bot */}
      <Dialog open={showBotModal} onOpenChange={setShowBotModal}>
        <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configurar Bot WhatsApp</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="botActive">Bot Ativo</Label>
                <p className="text-sm text-muted-foreground">Ativar respostas automáticas</p>
              </div>
              <Switch
                id="botActive"
                checked={botConfig.isActive}
                onCheckedChange={(checked) => setBotConfig((prev) => ({ ...prev, isActive: checked }))}
              />
            </div>

            <div>
              <Label htmlFor="welcomeMessage">Mensagem de Boas-vindas</Label>
              <Textarea
                id="welcomeMessage"
                value={botConfig.welcomeMessage}
                onChange={(e) => setBotConfig((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="businessHours">Horário de Funcionamento</Label>
                  <p className="text-sm text-muted-foreground">Enviar mensagem automática fora do horário</p>
                </div>
                <Switch
                  id="businessHours"
                  checked={botConfig.businessHours.enabled}
                  onCheckedChange={(checked) =>
                    setBotConfig((prev) => ({
                      ...prev,
                      businessHours: { ...prev.businessHours, enabled: checked },
                    }))
                  }
                />
              </div>

              {botConfig.businessHours.enabled && (
                <div>
                  <Label htmlFor="outsideHoursMessage">Mensagem Fora do Horário</Label>
                  <Textarea
                    id="outsideHoursMessage"
                    value={botConfig.businessHours.outsideHoursMessage}
                    onChange={(e) =>
                      setBotConfig((prev) => ({
                        ...prev,
                        businessHours: { ...prev.businessHours, outsideHoursMessage: e.target.value },
                      }))
                    }
                    rows={2}
                  />
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="transferMessage">Mensagem de Transferência</Label>
              <Textarea
                id="transferMessage"
                value={botConfig.transferToHuman.message}
                onChange={(e) =>
                  setBotConfig((prev) => ({
                    ...prev,
                    transferToHuman: { ...prev.transferToHuman, message: e.target.value },
                  }))
                }
                rows={2}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Palavras-chave: {botConfig.transferToHuman.keywords.join(', ')}
              </p>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setShowBotModal(false)}>
                Cancelar
              </Button>
              <Button>
                <Bot className="mr-2 h-4 w-4" />
                Salvar Configuração
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
