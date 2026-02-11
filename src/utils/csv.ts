interface LeadRow {
  id: string;
  name: string;
  email: string;
  gdpr_consent: boolean;
  source: string;
  created_at: Date;
}

function escapeCsvField(value: string): string {
  if (value.includes(',') || value.includes('\n') || value.includes('"')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function leadsToCsv(leads: LeadRow[]): string {
  const headers = ['id', 'name', 'email', 'gdpr_consent', 'source', 'created_at'];
  const headerLine = headers.join(',');

  const rows = leads.map((lead) => {
    return [
      escapeCsvField(lead.id),
      escapeCsvField(lead.name),
      escapeCsvField(lead.email),
      String(lead.gdpr_consent),
      escapeCsvField(lead.source),
      lead.created_at.toISOString(),
    ].join(',');
  });

  return [headerLine, ...rows].join('\n');
}
