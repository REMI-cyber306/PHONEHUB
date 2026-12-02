import { neon } from "@neondatabase/serverless";

export default async function handler(request, response) {
  response.setHeader("Content-Type", "application/json");
  response.setHeader("Cache-Control", "no-store");

  const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;

  if (!connectionString) {
    return response.status(503).json({
      error: "Neon database is not configured.",
    });
  }

  const sql = neon(connectionString);

  try {
    await sql`CREATE TABLE IF NOT EXISTS phonehub_users (
      email text PRIMARY KEY,
      name text NOT NULL,
      phone text DEFAULT '',
      wallet_balance numeric NOT NULL DEFAULT 10000000,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`;

    await sql`CREATE TABLE IF NOT EXISTS phonehub_orders (
      reference text PRIMARY KEY,
      customer jsonb NOT NULL,
      items jsonb NOT NULL,
      total numeric NOT NULL,
      subtotal numeric NOT NULL,
      discount numeric NOT NULL DEFAULT 0,
      bulk_offer text,
      created_at timestamptz NOT NULL,
      delivery_date timestamptz NOT NULL,
      status text NOT NULL,
      payment text NOT NULL,
      payment_status text NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS phonehub_activities (
      id bigserial PRIMARY KEY,
      action text NOT NULL,
      details text DEFAULT '',
      created_at timestamptz NOT NULL
    )`;

    await sql`CREATE TABLE IF NOT EXISTS phonehub_notifications (
      id bigserial PRIMARY KEY,
      email text NOT NULL,
      subject text NOT NULL,
      message text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`;

    await sql`ALTER TABLE phonehub_orders
      ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'Pending Approval',
      ADD COLUMN IF NOT EXISTS approved_at timestamptz,
      ADD COLUMN IF NOT EXISTS received_status text NOT NULL DEFAULT 'Not Received',
      ADD COLUMN IF NOT EXISTS received_at timestamptz,
      ADD COLUMN IF NOT EXISTS receipt_message text DEFAULT ''`;

    if (request.method === "GET") {
      const [users, orders, activities, notifications] = await Promise.all([
        sql`SELECT email, name, phone,
            wallet_balance::float AS "walletBalance",
            updated_at AS "updatedAt"
            FROM phonehub_users
            ORDER BY updated_at DESC`,
        sql`SELECT reference,
            customer,
            items,
            total::float AS total,
            subtotal::float AS subtotal,
            discount::float AS discount,
            bulk_offer AS "bulkOffer",
            created_at AS "createdAt",
            delivery_date AS "deliveryDate",
            status,
            payment,
            payment_status AS "paymentStatus",
            approval_status AS "approvalStatus",
            approved_at AS "approvedAt",
            received_status AS "receivedStatus",
            received_at AS "receivedAt",
            receipt_message AS "receiptMessage"
            FROM phonehub_orders
            ORDER BY created_at DESC`,
        sql`SELECT action, details, created_at AS "createdAt"
            FROM phonehub_activities
            ORDER BY created_at DESC
            LIMIT 200`,
        sql`SELECT email, subject, message, created_at AS "createdAt"
            FROM phonehub_notifications
            ORDER BY created_at DESC
            LIMIT 500`,
      ]);

      return response
        .status(200)
        .json({ users, orders, activities, notifications });
    }

    if (request.method === "POST") {
      const { action, payload } = request.body || {};

      if (action === "user") {
        await sql`INSERT INTO phonehub_users
          (email, name, phone, wallet_balance)
          VALUES (
            ${payload.email},
            ${payload.name || payload.email.split("@")[0]},
            ${payload.phone || ""},
            ${payload.walletBalance ?? 10000000}
          )
          ON CONFLICT (email) DO UPDATE SET
            name = EXCLUDED.name,
            phone = EXCLUDED.phone,
            wallet_balance = EXCLUDED.wallet_balance,
            updated_at = now()`;
      } else if (action === "order") {
        await sql`INSERT INTO phonehub_orders
          (reference, customer, items, total, subtotal, discount,
           bulk_offer, created_at, delivery_date, status, payment, payment_status,
           approval_status, received_status)
          VALUES (
            ${payload.reference},
            ${JSON.stringify(payload.customer)}::jsonb,
            ${JSON.stringify(payload.items)}::jsonb,
            ${payload.total},
            ${payload.subtotal},
            ${payload.discount || 0},
            ${payload.bulkOffer},
            ${payload.createdAt},
            ${payload.deliveryDate},
            ${payload.status},
            ${payload.payment},
            ${payload.paymentStatus},
            ${payload.approvalStatus || "Pending Approval"},
            ${payload.receivedStatus || "Not Received"}
          )
          ON CONFLICT (reference) DO NOTHING`;
      } else if (action === "activity") {
        await sql`INSERT INTO phonehub_activities (action, details, created_at)
          VALUES (
            ${payload.action},
            ${payload.details || ""},
            ${payload.createdAt}
          )`;
        await sql`DELETE FROM phonehub_activities
          WHERE id NOT IN (
            SELECT id FROM phonehub_activities
            ORDER BY created_at DESC
            LIMIT 200
          )`;
      } else if (action === "approve_order") {
        await sql`UPDATE phonehub_orders SET approval_status = 'Approved', approved_at = now(), status = 'Processing' WHERE reference = ${payload.reference}`;
      } else if (action === "reject_order") {
        await sql`UPDATE phonehub_orders SET approval_status = 'Rejected', status = 'Cancelled' WHERE reference = ${payload.reference}`;
      } else if (action === "confirm_received") {
        await sql`UPDATE phonehub_orders SET received_status = 'Received by Customer', received_at = now(), receipt_message = ${payload.message || "The customer confirmed successful delivery."}, status = 'Completed' WHERE reference = ${payload.reference}`;
      } else if (action === "notification") {
        await sql`INSERT INTO phonehub_notifications (email, subject, message, created_at)
          VALUES (
            ${payload.email},
            ${payload.subject},
            ${payload.message},
            ${payload.createdAt}
          )`;

        const resendKey = process.env.RESEND_API_KEY;
        if (resendKey && payload.email) {
          const resendResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from:
                process.env.PHONEHUB_EMAIL_FROM ||
                "PHONEHUB <onboarding@resend.dev>",
              to: [payload.email],
              subject: payload.subject,
              html: `<p>${payload.message}</p>`,
            }),
          });
          if (!resendResponse.ok)
            console.error(
              "Resend notification failed:",
              await resendResponse.text(),
            );
        }
      } else {
        return response.status(400).json({ error: "Unknown storage action" });
      }

      return response.status(200).json({ success: true });
    }

    return response.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    return response.status(500).json({ error: error.message });
  }
}
