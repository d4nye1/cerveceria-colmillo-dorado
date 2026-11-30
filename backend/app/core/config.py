class Settings:
    PROJECT_NAME: str = "Cervecería Colmillo Dorado - API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ]


settings = Settings()