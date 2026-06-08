import { NextResponse } from 'next/server';
import { getNotes, addNote, updateNote, deleteNote } from '../../../lib/db.js';

export async function GET(request) {
  try {
    const customerId = request.nextUrl.searchParams.get('customerId');
    if (!customerId) {
      return NextResponse.json({ success: false, message: 'customerId parameter is required' }, { status: 400 });
    }

    const notes = getNotes(customerId);
    return NextResponse.json({ success: true, notes });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { customerId, content, author } = await request.json();

    if (!customerId || !content) {
      return NextResponse.json({ success: false, message: 'customerId and content are required' }, { status: 400 });
    }

    const newNote = addNote(customerId, content, author || 'Matchmaker Admin');
    return NextResponse.json({ success: true, note: newNote }, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json({ success: false, message: 'Failed to create note' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const { id, content } = await request.json();

    if (!id || !content) {
      return NextResponse.json({ success: false, message: 'id and content are required' }, { status: 400 });
    }

    const updatedNote = updateNote(id, content);
    if (!updatedNote) {
      return NextResponse.json({ success: false, message: 'Note not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, note: updatedNote });
  } catch (error) {
    console.error('Error updating note:', error);
    return NextResponse.json({ success: false, message: 'Failed to update note' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'id parameter is required' }, { status: 400 });
    }

    const success = deleteNote(id);
    if (!success) {
      return NextResponse.json({ success: false, message: 'Note not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete note' }, { status: 500 });
  }
}
