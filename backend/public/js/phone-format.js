(function (root) {
  'use strict';

  var api = root.libphonenumber;
  var parse = api && api.parsePhoneNumberFromString;

  function formatPhone(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw) return '';

    // Los identificadores internos no son números de teléfono.
    if (/@(?:lid|g\.us|broadcast|newsletter)$/i.test(raw)) return '';

    // Solo aceptar JID telefónicos conocidos cuando se recibe un identificador.
    if (raw.indexOf('@') !== -1 && !/@(?:s\.whatsapp\.net|c\.us)$/i.test(raw)) return '';

    var base = raw.split('@')[0].split(':')[0];
    var digits = base.replace(/\D/g, '');
    if (!digits) return '';

    if (parse && digits.length >= 6 && digits.length <= 15) {
      try {
        var parsed = parse('+' + digits);
        if (parsed && parsed.isPossible()) {
          return parsed.formatInternational();
        }
      } catch (_) {}
    }

    // Respaldo sin inventar un país ni modificar el número original.
    return '+' + digits;
  }

  root.PGPhoneFormat = formatPhone;
})(window);
