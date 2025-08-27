import { User, Supplier, PayableAccount, ExpenseArea, Notification } from '@/types/models';

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Carlos Rodríguez',
    email: 'carlos.rodriguez@empresa.com',
    role: 'ejecutor',
    areaIds: ['area-1', 'area-2']
  },
  {
    id: '2',
    name: 'Ana Martínez',
    email: 'ana.martinez@empresa.com',
    role: 'contabilidad',
    areaIds: []
  },
  {
    id: '3',
    name: 'Luis Fernández',
    email: 'luis.fernandez@empresa.com',
    role: 'tesoreria',
    areaIds: []
  },
  {
    id: '4',
    name: 'María González',
    email: 'maria.gonzalez@empresa.com',
    role: 'gerencia',
    areaIds: []
  }
];

export const mockSuppliers: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Transportes Colombianos S.A.S',
    nit: '900123456-7',
    contactEmail: 'facturacion@transportescol.com',
    bankInformation: {
      bank: 'Bancolombia',
      accountType: 'corriente',
      accountNumber: '12345678901'
    },
    creditInFavorOfCompany: 2500000
  },
  {
    id: 'sup-2',
    name: 'Suministros Industriales Ltda',
    nit: '800456789-2',
    contactEmail: 'ventas@suministroind.com',
    bankInformation: {
      bank: 'Banco de Bogotá',
      accountType: 'ahorros',
      accountNumber: '98765432109'
    },
    creditInFavorOfCompany: 0
  },
  {
    id: 'sup-3',
    name: 'Tecnología y Sistemas',
    nit: '900789123-4',
    contactEmail: 'admin@tecysistemas.com',
    bankInformation: {
      bank: 'Davivienda',
      accountType: 'corriente',
      accountNumber: '55566677788'
    },
    creditInFavorOfCompany: 850000
  },
  {
    id: 'sup-4',
    name: 'Servicios Logísticos del Norte',
    nit: '800321654-9',
    contactEmail: 'contabilidad@logisticanorte.com',
    bankInformation: {
      bank: 'BBVA Colombia',
      accountType: 'corriente',
      accountNumber: '77788899900'
    },
    creditInFavorOfCompany: 0
  },
  {
    id: 'sup-5',
    name: 'Papelería y Oficina',
    nit: '900147258-6',
    contactEmail: 'ventas@papeleriaoficina.com',
    bankInformation: {
      bank: 'Banco Popular',
      accountType: 'ahorros',
      accountNumber: '11122233344'
    },
    creditInFavorOfCompany: 125000
  },
  {
    id: 'sup-6',
    name: 'Construcciones y Mantenimiento',
    nit: '800963741-1',
    contactEmail: 'proyectos@construmantenimiento.com',
    bankInformation: {
      bank: 'Bancolombia',
      accountType: 'corriente',
      accountNumber: '99988877766'
    },
    creditInFavorOfCompany: 0
  },
  {
    id: 'sup-7',
    name: 'Consultores Financieros',
    nit: '900852147-3',
    contactEmail: 'servicios@consultoresfinance.com',
    bankInformation: {
      bank: 'Banco de Occidente',
      accountType: 'corriente',
      accountNumber: '44455566677'
    },
    creditInFavorOfCompany: 1200000
  },
  {
    id: 'sup-8',
    name: 'Equipos y Maquinaria',
    nit: '800741852-8',
    contactEmail: 'ventas@equiposmaquinaria.com',
    bankInformation: {
      bank: 'Colpatria',
      accountType: 'corriente',
      accountNumber: '22233344455'
    },
    creditInFavorOfCompany: 0
  },
  {
    id: 'sup-9',
    name: 'Alimentación Empresarial',
    nit: '900654321-5',
    contactEmail: 'servicios@alimentacionemp.com',
    bankInformation: {
      bank: 'Banco Caja Social',
      accountType: 'ahorros',
      accountNumber: '66677788899'
    },
    creditInFavorOfCompany: 450000
  },
  {
    id: 'sup-10',
    name: 'Seguridad Integral',
    nit: '800159753-7',
    contactEmail: 'contratos@seguridadintegral.com',
    bankInformation: {
      bank: 'Banco AV Villas',
      accountType: 'corriente',
      accountNumber: '33344455566'
    },
    creditInFavorOfCompany: 750000
  }
];

export const mockExpenseAreas: ExpenseArea[] = [
  {
    id: 'area-1',
    name: 'Logística',
    budget: 50000000,
    spent: 32000000,
    committed: 8000000
  },
  {
    id: 'area-2',
    name: 'Operaciones',
    budget: 75000000,
    spent: 45000000,
    committed: 15000000
  },
  {
    id: 'area-3',
    name: 'Comercial',
    budget: 30000000,
    spent: 18000000,
    committed: 5000000
  },
  {
    id: 'area-4',
    name: 'Administración',
    budget: 25000000,
    spent: 12000000,
    committed: 3000000
  }
];

export const mockPayableAccounts: PayableAccount[] = [
  {
    id: 'acc-1',
    invoiceNumber: 'FV-2024-001',
    supplierId: 'sup-1',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-1',
    paymentOrderId: 'po-1',
    generationDate: '2024-01-15',
    dueDate: '2024-02-15',
    amount: 5500000,
    description: 'Servicios de transporte enero 2024',
    invoiceUrl: '/facturas/fv-2024-001.pdf',
    status: 'procesando',
    priority: 'Urgente',
    type: 'Normal',
    isRecurring: true,
    recurrencePeriod: 'mensual'
  },
  {
    id: 'acc-2',
    invoiceNumber: 'FV-2024-002',
    supplierId: 'sup-2',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    generationDate: '2024-01-16',
    dueDate: '2024-02-16',
    amount: 3200000,
    description: 'Suministros de oficina y equipos',
    invoiceUrl: '/facturas/fv-2024-002.pdf',
    status: 'por_causar',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-3',
    invoiceNumber: 'FV-2024-003',
    supplierId: 'sup-3',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-1',
    generationDate: '2024-01-17',
    dueDate: '2024-02-17',
    amount: 8750000,
    description: 'Implementación sistema de gestión',
    invoiceUrl: '/facturas/fv-2024-003.pdf',
    status: 'por_pagar',
    priority: 'Urgente',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-4',
    invoiceNumber: 'ANT-2024-001',
    supplierId: 'sup-4',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-1',
    paymentOrderId: 'po-2',
    generationDate: '2024-01-18',
    dueDate: '2024-02-18',
    amount: 12000000,
    description: 'Anticipo servicios logísticos Q1',
    invoiceUrl: '/facturas/ant-2024-001.pdf',
    status: 'procesando',
    priority: 'Urgente',
    type: 'Anticipo',
    isRecurring: false
  },
  {
    id: 'acc-5',
    invoiceNumber: 'FV-2024-005',
    supplierId: 'sup-5',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-3',
    generationDate: '2024-01-19',
    dueDate: '2024-02-19',
    amount: 450000,
    description: 'Material de oficina mensual',
    invoiceUrl: '/facturas/fv-2024-005.pdf',
    status: 'por_causar',
    priority: 'Pendiente',
    type: 'Normal',
    isRecurring: true,
    recurrencePeriod: 'mensual'
  },
  {
    id: 'acc-6',
    invoiceNumber: 'FV-2024-006',
    supplierId: 'sup-6',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    generationDate: '2024-01-20',
    dueDate: '2024-02-20',
    amount: 15000000,
    description: 'Mantenimiento infraestructura',
    invoiceUrl: '/facturas/fv-2024-006.pdf',
    status: 'requiere_aprobacion',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-7',
    invoiceNumber: 'FV-2024-007',
    supplierId: 'sup-7',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-4',
    generationDate: '2024-01-21',
    dueDate: '2024-02-21',
    amount: 2800000,
    description: 'Consultoría financiera enero',
    invoiceUrl: '/facturas/fv-2024-007.pdf',
    status: 'pagado',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false,
    paymentReceiptUrl: '/recibos/rec-2024-007.pdf'
  },
  {
    id: 'acc-8',
    invoiceNumber: 'REC-2024-001',
    supplierId: 'sup-8',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    paymentOrderId: 'po-3',
    generationDate: '2024-01-22',
    dueDate: '2024-02-22',
    amount: 25000000,
    description: 'Recarga equipos industriales',
    invoiceUrl: '/facturas/rec-2024-001.pdf',
    status: 'procesando',
    priority: 'Urgente',
    type: 'Recarga',
    isRecurring: false
  },
  {
    id: 'acc-9',
    invoiceNumber: 'FV-2024-009',
    supplierId: 'sup-9',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-4',
    generationDate: '2024-01-23',
    dueDate: '2024-02-23',
    amount: 1800000,
    description: 'Servicios de alimentación',
    invoiceUrl: '/facturas/fv-2024-009.pdf',
    status: 'por_pagar',
    priority: 'Pendiente',
    type: 'Normal',
    isRecurring: true,
    recurrencePeriod: 'mensual'
  },
  {
    id: 'acc-10',
    invoiceNumber: 'FV-2024-010',
    supplierId: 'sup-10',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-1',
    generationDate: '2024-01-24',
    dueDate: '2024-02-24',
    amount: 6500000,
    description: 'Servicios de seguridad enero',
    invoiceUrl: '/facturas/fv-2024-010.pdf',
    status: 'por_causar',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: true,
    recurrencePeriod: 'mensual'
  },
  {
    id: 'acc-11',
    invoiceNumber: 'FV-2024-011',
    supplierId: 'sup-1',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-1',
    generationDate: '2024-01-25',
    dueDate: '2024-02-25',
    amount: 4200000,
    description: 'Transporte de mercancía especial',
    invoiceUrl: '/facturas/fv-2024-011.pdf',
    status: 'rechazado',
    priority: 'Pendiente',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-12',
    invoiceNumber: 'FV-2024-012',
    supplierId: 'sup-3',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    generationDate: '2024-01-26',
    dueDate: '2024-02-26',
    amount: 9500000,
    description: 'Licencias de software anuales',
    invoiceUrl: '/facturas/fv-2024-012.pdf',
    status: 'descargado',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false,
    paymentReceiptUrl: '/recibos/rec-2024-012.pdf'
  },
  {
    id: 'acc-16',
    invoiceNumber: 'EXT-2024-001',
    supplierId: 'sup-1',
    assignedExecutiveId: '', // Empty for unassigned
    expenseAreaId: 'area-1',
    generationDate: '2024-01-30',
    dueDate: '2024-03-01',
    amount: 7500000,
    description: 'Servicios externos - Sistema contable',
    invoiceUrl: '/facturas/ext-2024-001.pdf',
    status: 'por_asignar',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-17',
    invoiceNumber: 'EXT-2024-002',
    supplierId: 'sup-3',
    assignedExecutiveId: '', // Empty for unassigned
    expenseAreaId: 'area-2',
    generationDate: '2024-01-31',
    dueDate: '2024-03-02',
    amount: 12000000,
    description: 'Implementación módulo adicional',
    invoiceUrl: '/facturas/ext-2024-002.pdf',
    status: 'por_asignar',
    priority: 'Urgente',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-13',
    invoiceNumber: 'FV-2024-013',
    supplierId: 'sup-4',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-3',
    generationDate: '2024-01-27',
    dueDate: '2024-02-27',
    amount: 3750000,
    description: 'Servicios de distribución',
    invoiceUrl: '/facturas/fv-2024-013.pdf',
    status: 'por_pagar',
    priority: 'Pendiente',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-14',
    invoiceNumber: 'FV-2024-014',
    supplierId: 'sup-6',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    generationDate: '2024-01-28',
    dueDate: '2024-02-28',
    amount: 22000000,
    description: 'Remodelación oficinas principales',
    invoiceUrl: '/facturas/fv-2024-014.pdf',
    status: 'requiere_aprobacion',
    priority: 'Urgente',
    type: 'Normal',
    isRecurring: false
  },
  {
    id: 'acc-15',
    invoiceNumber: 'FV-2024-015',
    supplierId: 'sup-8',
    assignedExecutiveId: '1',
    expenseAreaId: 'area-2',
    generationDate: '2024-01-29',
    dueDate: '2024-03-01',
    amount: 18500000,
    description: 'Compra de maquinaria nueva',
    invoiceUrl: '/facturas/fv-2024-015.pdf',
    status: 'por_causar',
    priority: 'Importante',
    type: 'Normal',
    isRecurring: false
  }
];

export const mockNotifications: Notification[] = [
  {
    id: 'not-1',
    userId: '2',
    title: 'Nueva factura por causar',
    message: 'FV-2024-002 requiere procesamiento',
    type: 'info',
    read: false,
    createdAt: '2024-01-16T10:30:00Z',
    relatedItemId: 'acc-2'
  },
  {
    id: 'not-2',
    userId: '3',
    title: 'Orden de pago lista',
    message: 'Orden PO-001 lista para descarga',
    type: 'success',
    read: false,
    createdAt: '2024-01-18T14:15:00Z',
    relatedItemId: 'acc-1'
  },
  {
    id: 'not-3',
    userId: '4',
    title: 'Aprobación requerida',
    message: 'FV-2024-014 requiere aprobación gerencial',
    type: 'warning',
    read: false,
    createdAt: '2024-01-28T09:45:00Z',
    relatedItemId: 'acc-14'
  },
  {
    id: 'not-4',
    userId: '1',
    title: 'Factura rechazada',
    message: 'FV-2024-011 ha sido rechazada',
    type: 'error',
    read: true,
    createdAt: '2024-01-25T16:20:00Z',
    relatedItemId: 'acc-11'
  }
];