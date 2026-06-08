import { NextResponse } from 'next/server';
import { getCustomerById, updateCustomerStatus } from '../../../../lib/db.js';

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    const customer = getCustomerById(id);

    if (!customer) {
      return NextResponse.json({ success: false, message: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, customer });
  } catch (error) {
    console.error('Error fetching customer details:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch customer details' }, { status: 500 });
  }
}

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json({ success: false, message: 'Status is required' }, { status: 400 });
    }

    const updated = updateCustomerStatus(id, status);

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, customer: updated });
  } catch (error) {
    console.error('Error updating customer status:', error);
    return NextResponse.json({ success: false, message: 'Failed to update customer status' }, { status: 500 });
  }
}
