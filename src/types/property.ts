export type PropertyType = 'Apartment' | 'House' | 'Commercial';
export type PropertyStatus = 'Vacant' | 'Rented' | 'Maintenance' | 'Reserved';

export interface Property {
  id: string;
  name: string;
  address: string;
  property_type: PropertyType;
  floor_unit: string;
  area: number;
  planned_rent: number;
  amenities: string[];
  status: PropertyStatus;
  date_added: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  tenant?: {
    id: string;
    full_name: string;
    phone: string; // Add phone property
    monthly_rent: number;
    start_date: string;
    end_date?: string;
    status: 'Active' | 'Inactive';
  } | null;
}

export interface PropertyFormData extends Omit<Property, 'id' | 'created_at' | 'updated_at' | 'tenant'> {}
