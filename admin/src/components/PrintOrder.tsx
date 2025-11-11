import { IOrder } from '@/store/useOrders/types';

interface IProps {
  order: IOrder;
}

export function PrintOrder({ order }: IProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDateTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('pt-BR');
  };

  const printOrder = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = generatePrintContent();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Pedido ${order.orderNumber}</title>
          <style>
            @media print {
              body {
                margin: 0;
                padding: 20px;
                font-family: 'Courier New', monospace;
                font-size: 12px;
                line-height: 1.2;
                color: black;
                background: white;
              }
              
              .receipt {
                width: 48ch;
                max-width: 100%;
                margin: 0 auto;
              }
              
              .center {
                text-align: center;
              }
              
              .bold {
                font-weight: bold;
              }
              
              .separator {
                border-top: 1px dashed #000;
                margin: 10px 0;
              }
              
              .row {
                display: flex;
                justify-content: space-between;
                margin: 2px 0;
              }
              
              .no-print {
                display: none;
              }
              
              table {
                width: 100%;
                border-collapse: collapse;
              }
              
              td {
                padding: 2px 0;
                vertical-align: top;
              }
              
              .item-row {
                margin: 5px 0;
              }
              
              .item-name {
                font-weight: bold;
              }
              
              .item-details {
                font-size: 11px;
                color: #666;
              }
            }
            
            @media screen {
              body {
                font-family: 'Courier New', monospace;
                max-width: 400px;
                margin: 20px auto;
                padding: 20px;
                background: #f5f5f5;
              }
              
              .receipt {
                background: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
              }
              
              .print-button {
                margin: 20px 0;
                padding: 10px 20px;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 14px;
              }
              
              .print-button:hover {
                background: #0056b3;
              }
            }
          </style>
        </head>
        <body>
          ${printContent}
          <div class="no-print" style="text-align: center; margin-top: 20px;">
            <button class="print-button" onclick="window.print()">Imprimir</button>
            <button class="print-button" onclick="window.close()" style="background: #6c757d; margin-left: 10px;">Fechar</button>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
  };

  const generatePrintContent = () => {
    const companyName = 'NOME DA EMPRESA'; // Pode ser dinâmico
    const companyPhone = '(11) 99999-9999'; // Pode ser dinâmico
    const companyAddress = 'Endereço da empresa'; // Pode ser dinâmico

    return `
      <div class="receipt">
        <div class="center bold">
          ${companyName}
        </div>
        <div class="center">
          ${companyPhone}
        </div>
        <div class="center">
          ${companyAddress}
        </div>
        
        <div class="separator"></div>
        
        <div class="center bold">
          PEDIDO ${order.orderNumber}
        </div>
        
        <div class="separator"></div>
        
        <table>
          <tr>
            <td><strong>Data/Hora:</strong></td>
            <td>${formatDateTime(order.createdAt)}</td>
          </tr>
          <tr>
            <td><strong>Cliente:</strong></td>
            <td>${order.customer.name}</td>
          </tr>
          <tr>
            <td><strong>Telefone:</strong></td>
            <td>${order.customer.phone}</td>
          </tr>
          ${
            order.deliveryMethod === 'delivery'
              ? `
          <tr>
            <td><strong>Endereço:</strong></td>
            <td>
              ${order.customer.address.street}<br>
              ${order.customer.address.neighborhood}<br>
              ${order.customer.address.city}
              ${order.customer.address.complement ? `<br>${order.customer.address.complement}` : ''}
            </td>
          </tr>
          `
              : ''
          }
          <tr>
            <td><strong>Tipo:</strong></td>
            <td>${order.deliveryMethod === 'delivery' ? 'DELIVERY' : 'RETIRADA'}</td>
          </tr>
          ${
            order.paymentMethod
              ? `
          <tr>
            <td><strong>Pagamento:</strong></td>
            <td>${order.paymentMethod}</td>
          </tr>
          `
              : ''
          }
        </table>
        
        <div class="separator"></div>
        
        <div class="bold">ITENS DO PEDIDO:</div>
        
        ${order.items
          .map(
            (item) => `
          <div class="item-row">
            <div class="item-name">
              ${item.quantity}x ${item.product.name}
            </div>
            <div class="row">
              <span>Unit: ${formatCurrency(item.unitPrice)}</span>
              <span class="bold">${formatCurrency(item.totalPrice)}</span>
            </div>
            ${
              item.addOns && item.addOns.length > 0
                ? `
              <div class="item-details">
                Adicionais:
                ${item.addOns
                  .map(
                    (addon) => `
                  <br>+ ${addon.quantity}x ${addon.name} (${formatCurrency(addon.price)})
                `,
                  )
                  .join('')}
              </div>
            `
                : ''
            }
            ${
              item.observations
                ? `
              <div class="item-details">
                Obs: ${item.observations}
              </div>
            `
                : ''
            }
          </div>
        `,
          )
          .join('')}
        
        <div class="separator"></div>
        
        <table>
          <tr>
            <td><strong>Subtotal:</strong></td>
            <td class="bold">${formatCurrency(order.subtotal)}</td>
          </tr>
          ${
            order.deliveryFee
              ? `
          <tr>
            <td><strong>Taxa de Entrega:</strong></td>
            <td class="bold">${formatCurrency(order.deliveryFee)}</td>
          </tr>
          `
              : ''
          }
          ${
            order.discount
              ? `
          <tr>
            <td><strong>Desconto:</strong></td>
            <td class="bold">-${formatCurrency(order.discount.value)}</td>
          </tr>
          `
              : ''
          }
          <tr style="border-top: 1px solid #000; margin-top: 5px;">
            <td><strong>TOTAL:</strong></td>
            <td class="bold">${formatCurrency(order.total)}</td>
          </tr>
        </table>
        
        ${
          order.observations
            ? `
          <div class="separator"></div>
          <div>
            <strong>Observações:</strong><br>
            ${order.observations}
          </div>
        `
            : ''
        }
        
        ${
          order.estimatedTime
            ? `
          <div class="separator"></div>
          <div class="center">
            <strong>Tempo Estimado: ${order.estimatedTime} minutos</strong>
          </div>
        `
            : ''
        }
        
        <div class="separator"></div>
        <div class="center">
          Obrigado pela preferência!
        </div>
        <div class="separator"></div>
      </div>
    `;
  };

  return (
    <button
      onClick={printOrder}
      className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"
        />
      </svg>
      Imprimir
    </button>
  );
}
