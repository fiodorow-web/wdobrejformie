/* eslint-disable no-restricted-syntax --
 * Mail clients support neither stylesheets nor var(), so colours and sizes have
 * to be written out. Each colour is the value of the token named next to it.
 */
import { site } from '@/content/site';
import { escapeHtml } from './mail';

/**
 * The common look of the messages the site sends to the poradnia. Tables and
 * inline styles, because that is all Gmail and Outlook agree on; no images,
 * because inboxes block them until someone clicks.
 */

const color = {
  page: '#f1f9ef', // --green-50
  accent: '#10730e', // --green-700
  surface: '#ffffff', // --neutral-0
  line: '#e1e7de', // --neutral-200
  muted: '#4f594b', // --neutral-600
  text: '#14170f', // --neutral-900
} as const;

const withBreaks = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export function emailHeading(title: string): string {
  return `<h2 style="margin:28px 0 0;padding:0 0 8px;border-bottom:2px solid ${color.accent};font-size:18px;line-height:1.3;color:${color.accent}">${escapeHtml(title)}</h2>`;
}

/** Running text the sender wrote, set large enough to simply read. */
export function emailMessage(value: string): string {
  return `<p style="margin:0;padding:16px 0 0;font-size:16px;line-height:1.6;color:${color.text}">${withBreaks(value)}</p>`;
}

export interface EmailRow {
  label: string;
  value: string;
  href?: string;
}

/** Question on the left, answer on the right; an empty answer says so in grey. */
export function emailRows(rows: readonly EmailRow[], emptyText = ''): string {
  const cells = rows.map(({ label, value, href }) => {
    const shown = href
      ? `<a href="${escapeHtml(href)}" style="color:${color.accent}">${withBreaks(value)}</a>`
      : withBreaks(value || emptyText);
    const look = value
      ? `font-weight:700;color:${color.text}`
      : `font-style:italic;color:${color.muted}`;
    return `
      <tr>
        <td valign="top" width="38%" style="padding:10px 16px 10px 0;border-bottom:1px solid ${color.line};font-size:14px;line-height:1.5;color:${color.muted}">${escapeHtml(label)}</td>
        <td valign="top" style="padding:10px 0;border-bottom:1px solid ${color.line};font-size:15px;line-height:1.5;word-break:break-word;${look}">${shown}</td>
      </tr>`;
  });
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${cells.join('')}</table>`;
}

export interface EmailAction {
  label: string;
  href: string;
}

export function emailLayout(content: {
  eyebrow: string;
  title: string;
  /** The line an inbox shows after the subject. */
  preview: string;
  actions: readonly EmailAction[];
  body: string;
  footer: string;
}): string {
  const buttons = content.actions
    .map(
      ({ label, href }, index) =>
        `<a href="${escapeHtml(href)}" style="display:inline-block;margin:16px 8px 0 0;padding:12px 22px;border:1px solid ${color.accent};border-radius:999px;font-size:15px;font-weight:700;text-decoration:none;${
          index === 0
            ? `background:${color.accent};color:${color.surface}`
            : `background:${color.surface};color:${color.accent}`
        }">${escapeHtml(label)}</a>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="pl">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body style="margin:0;padding:0;background:${color.page}">
    <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(content.preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.page}" style="font-family:Arial,Helvetica,sans-serif">
      <tr>
        <td align="center" style="padding:24px 12px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.surface}" style="max-width:640px;border:1px solid ${color.line};border-radius:16px;border-collapse:separate;overflow:hidden;text-align:left">
            <tr>
              <td bgcolor="${color.accent}" style="padding:16px 28px;font-size:16px;font-weight:700;color:${color.surface}">${escapeHtml(site.name)}</td>
            </tr>
            <tr>
              <td style="padding:28px">
                <p style="margin:0;font-size:14px;font-weight:700;color:${color.accent}">${escapeHtml(content.eyebrow)}</p>
                <h1 style="margin:6px 0 0;font-size:26px;line-height:1.25;color:${color.text}">${escapeHtml(content.title)}</h1>
                ${buttons}
                ${content.body}
                <p style="margin:28px 0 0;font-size:13px;line-height:1.5;color:${color.muted}">${escapeHtml(content.footer)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
