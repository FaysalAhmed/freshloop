import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Product } from '../domain/catalog';
import type { AudienceContext, StorefrontPage } from '../domain/storefront';
import type { StorefrontService } from '../services/storefrontService';

export interface UseStorefrontDataResult {
  catalog: Product[];
  catalogById: ReadonlyMap<string, Product>;
  pageConfig: StorefrontPage | null;
  isLoadingConfig: boolean;
  isLoadingCatalog: boolean;
  configError: string | null;
  catalogError: string | null;
  retryConfig: () => void;
  retryCatalog: () => void;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function useStorefrontData(
  service: StorefrontService,
  audience: AudienceContext,
): UseStorefrontDataResult {
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [pageConfig, setPageConfig] = useState<StorefrontPage | null>(null);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true);
  const [isLoadingConfig, setIsLoadingConfig] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [catalogReloadToken, setCatalogReloadToken] = useState(0);
  const [configReloadToken, setConfigReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingCatalog(true);
    setCatalogError(null);

    service
      .getCatalog(controller.signal)
      .then((products) => {
        if (!controller.signal.aborted) {
          setCatalog(products);
          setIsLoadingCatalog(false);
        }
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) {
          return;
        }
        setCatalogError(
          error instanceof Error
            ? error.message
            : 'Could not load the grocery catalog.',
        );
        setIsLoadingCatalog(false);
      });

    return () => controller.abort();
  }, [service, catalogReloadToken]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoadingConfig(true);
    setConfigError(null);

    service
      .getPageConfig(audience, controller.signal)
      .then((config) => {
        if (!controller.signal.aborted) {
          setPageConfig(config);
          setIsLoadingConfig(false);
        }
      })
      .catch((error: unknown) => {
        if (isAbortError(error) || controller.signal.aborted) {
          return;
        }
        setConfigError(
          error instanceof Error
            ? error.message
            : 'Could not load personalized storefront sections.',
        );
        setIsLoadingConfig(false);
      });

    return () => controller.abort();
  }, [service, audience, configReloadToken]);

  const catalogById = useMemo(
    () => new Map(catalog.map((product) => [product.id, product])),
    [catalog],
  );

  const retryCatalog = useCallback(() => {
    setCatalogReloadToken((prev) => prev + 1);
  }, []);

  const retryConfig = useCallback(() => {
    setConfigReloadToken((prev) => prev + 1);
  }, []);

  return {
    catalog,
    catalogById,
    pageConfig,
    isLoadingConfig,
    isLoadingCatalog,
    configError,
    catalogError,
    retryConfig,
    retryCatalog,
  };
}
