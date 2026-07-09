type Contributor = { id: string; name: string | null; image: string | null } | null;

/**
 * "Added by … on …" credit for user-contributed names. Pure/synchronous so it
 * never reads cookies (which would opt the ISR name page into dynamic
 * rendering). Anonymous submissions render as "Anonymous" and the real
 * identity is never sent to the client - admins see contributors in the admin
 * panel instead.
 */
export function Byline({
  createdBy,
  anonymous,
  createdAt,
}: {
  createdBy: Contributor;
  anonymous: boolean;
  createdAt: Date;
}) {
  if (!createdBy) return null; // seeded/admin-created names have no contributor

  const date = new Date(createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const who = anonymous ? 'Anonymous' : (createdBy.name ?? 'a community member');

  return (
    <p className="not-prose mt-1 text-xs text-fd-muted-foreground">
      Added by {who} on {date}
    </p>
  );
}
