/** @type {import('astro-i18next').AstroI18nextConfig} */
module.exports = {
    defaultLocale: "es",
    locales: ["es", "en", "fr"],
    routes:{
      en:{
        hoteles:{
          index:"hotels"
        }
      },
      fr:{
        hoteles:{
          index:"les-hotels"
        }
      }

    }
  };