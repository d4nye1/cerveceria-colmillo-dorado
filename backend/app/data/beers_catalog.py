from app.models.schemas import Beer

INITIAL_BEERS_CATALOG: list[Beer] = [
    Beer(
        id=1,
        slug="colmillo-dorado-american-ipa",
        name="Colmillo Dorado American IPA",
        style="American IPA",
        description=(
            "Cerveza artesanal mexicana elaborada en Tlalnepantla de Baz con carácter firme, "
            "perfil aromático a lúpulo y cuerpo equilibrado. El precio de ser leyenda."
        ),
        abv=None,
        ibu=None,
        presentation="Lata 355 ml · [PENDIENTE DE DEFINIR]",
        price_mxn=0.0,
        image_url="/cerveza-ipa.jpeg",
        availability="available",
        tasting_notes=[
            "Notas cítricas y lupuladas [PENDIENTE DE DEFINIR]",
            "Espuma cremosa y retrogusto definido",
        ],
    ),
    Beer(
        id=2,
        slug="colmillo-dorado-edicion-etiqueta",
        name="Colmillo Dorado · Lote Especial",
        style="[PENDIENTE DE DEFINIR]",
        description=(
            "Segunda propuesta artesanal de Cervecería Colmillo Dorado en preparación bajo "
            "estándares de calidad selecta."
        ),
        abv=None,
        ibu=None,
        presentation="[PENDIENTE DE DEFINIR]",
        price_mxn=0.0,
        image_url="/etiqueta.jpeg",
        availability="coming_soon",
        tasting_notes=["[PENDIENTE DE DEFINIR]"],
    ),
]