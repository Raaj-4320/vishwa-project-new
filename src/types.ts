export type UserRole = 'admin' | 'seller' | 'customer' | 'delivery' | 'pharmacist';

export interface Address {
  id: string;
  label: string;
  country: string;
  state: string;
  city: string;
  area: string;
  locality: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phoneNumber?: string;
  photoURL?: string;
  addresses: Address[];
  createdAt: string;
}

export interface Pharmacy {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  address: Partial<Address>;
  contactNumber: string;
  email: string;
  operatingHours: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  minOrderValue: number;
  deliveryFee: number;
  rating: number;
  reviewCount: number;
  image: string;
  createdAt: string;
}

export interface ServiceArea {
  id: string;
  pharmacyId: string;
  city: string;
  area: string;
  pincode: string;
  deliveryTime: string;
}

export interface MedicineMaster {
  id: string;
  brandName: string;
  genericName: string;
  category: string;
  dosageForm: string;
  strength: string;
  rxRequired: boolean;
  description: string;
  manufacturer: string;
  image: string;
}

export interface SellerMedicine {
  id: string;
  pharmacyId: string;
  medicineMasterId: string;
  price: number;
  discountPrice?: number;
  stock: number;
  isVisible: boolean;
  isFeatured: boolean;
  // Joined data for convenience
  masterData?: MedicineMaster;
  pharmacyData?: Pharmacy;
}

export interface InventoryBatch {
  id: string;
  sellerMedicineId: string;
  pharmacyId: string;
  batchNumber: string;
  purchaseQty: number;
  soldQty: number;
  currentStock: number;
  expiryDate: string;
  mfgDate: string;
  buyPrice: number;
  sellPrice: number;
  supplier: string;
}

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'awaiting_prescription' 
  | 'prescription_under_review' 
  | 'packed' 
  | 'ready_for_pickup' 
  | 'assigned' 
  | 'out_for_delivery' 
  | 'delivered' 
  | 'cancelled' 
  | 'rejected';

export interface Order {
  id: string;
  customerId: string;
  pharmacyId: string;
  status: OrderStatus;
  totalAmount: number;
  deliveryAddress: Partial<Address>;
  orderType: 'delivery' | 'pickup';
  prescriptionId?: string;
  createdAt: string;
  updatedAt: string;
  // Joined data
  items?: OrderItem[];
  pharmacyName?: string;
  customerName?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  sellerMedicineId: string;
  medicineName: string;
  quantity: number;
  price: number;
}

export interface Prescription {
  id: string;
  customerId: string;
  orderId?: string;
  imageUrl: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'clarification_required';
  pharmacistId?: string;
  remarks?: string;
  createdAt: string;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  deliveryStaffId: string;
  status: 'assigned' | 'picked_up' | 'delivered' | 'failed';
  notes?: string;
  assignedAt: string;
  completedAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'stock' | 'system' | 'prescription';
  isRead: boolean;
  createdAt: string;
}
