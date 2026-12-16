/**
 * Textos de presentación de un hotel que comparten la tarjeta, la fila del
 * mapa y la ficha (cercanía a la playa, enlaces de contacto).
 */
import type { FuncionTraducir } from "../i18n/traducir";
import type { Hotel } from "./hoteles";

/** "Frente a la playa", "5 min a pie de la playa", "Cerca de la playa" o "". */
export function textoPlaya(hotel: Hotel, t: FuncionTraducir): string {
  if (hotel.cercaniaPlaya === "frente") return t("playa.frente");
  if (hotel.cercaniaPlaya === "cerca") {
    return hotel.distanciaPlaya
      ? t("hoteles.minutosPlaya").replace("{cantidad}", String(hotel.distanciaPlaya))
      : t("hoteles.cercaPlaya");
  }
  return "";
}

/** Enlace tel: para un teléfono local de Zihuatanejo (10 dígitos → +52). */
export function enlaceTelefono(telefono: string): string {
  const digitos = telefono.replace(/\D/g, "");
  return `tel:+${digitos.length === 10 ? `52${digitos}` : digitos}`;
}

/** Enlace de WhatsApp con un mensaje inicial. */
export function enlaceWhatsapp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Número de WhatsApp legible: 527551234567 → +52 755 123 4567. */
export function whatsappLegible(numero: string): string {
  const local = numero.replace(/^521?/, "");
  return `+52 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}
