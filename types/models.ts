export type UserRole = 'ejecutor' | 'tesoreria' | 'gerencia' | 'contabilidad';
export type InvoiceStatus = 'por_asignar' | 'por_causar' | 'por_pagar' | 'procesando' | 'descargado' | 'requiere_aprobacion' | 'pagado' | 'rechazado';
export type InvoiceType = 'Normal' | 'Anticipo' | 'Recarga';
export type InvoicePriority = 'Urgente' | 'Importante' | 'Pendiente';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  areaIds: string[];
}

export interface Supplier {
  id: string;
  name: string;
  nit: string;
  contactEmail: string;
  bankInformation: {
    bank: string;
    accountType: 'ahorros' | 'corriente';
    accountNumber: string;
  };
  creditInFavorOfCompany: number;
}

export interface PayableAccount {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  assignedExecutiveId: string;
  expenseAreaId: string;
  paymentOrderId?: string | null;
  generationDate: string;
  dueDate: string;
  amount: number;
  description: string;
  invoiceUrl: string;
  status: InvoiceStatus;
  priority: InvoicePriority;
  type: InvoiceType;
  isRecurring: boolean;
  recurrencePeriod?: 'semanal' | 'mensual' | null;
  paymentReceiptUrl?: string | null;
}

export interface ExpenseArea {
  id: string;
  name: string;
  budget: number;
  spent: number;
  committed: number;
}

export interface PaymentOrder {
  id: string;
  accountIds: string[];
  totalAmount: number;
  createdDate: string;
  approvedDate?: string | null;
  status: 'pendiente' | 'aprobado' | 'rechazado';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
  relatedItemId?: string;
}