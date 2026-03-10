import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Define the absolute path to catalog.json
const CATALOG_PATH = path.join(process.cwd(), '..', 'catalog.json');

export async function GET() {
  try {
    if (!fs.existsSync(CATALOG_PATH)) {
      return NextResponse.json([]);
    }
    const fileContent = fs.readFileSync(CATALOG_PATH, 'utf-8');
    const data = JSON.parse(fileContent);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading catalog:', error);
    return NextResponse.json({ error: 'Failed to read catalog data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const updatedCatalog = await request.json();

    // Basic validation
    if (!Array.isArray(updatedCatalog)) {
      return NextResponse.json({ error: 'Data must be an array' }, { status: 400 });
    }

    // Write back to the filesystem safely
    fs.writeFileSync(CATALOG_PATH, JSON.stringify(updatedCatalog, null, 2), 'utf-8');

    return NextResponse.json({ success: true, message: 'Catálogo atualizado com sucesso' });
  } catch (error) {
    console.error('Error writing to catalog:', error);
    return NextResponse.json({ error: 'Failed to save catalog data' }, { status: 500 });
  }
}
