# TODO

- [ ] Discover backend endpoint response shape for user packages (already identified `/fapi/packages/package-list` mapped to `packageList`).
- [ ] Add `getPackagesFromApi()` (or similar) to `CompanyInfoService` to call the fapi packages endpoint.
- [ ] Update `PackagesComponent` to call the API and map response into `HealthPackage`/`PackageData` for `app-package-card`.
- [ ] Fix mapping field mismatch (`packageOrder` vs `order`) and compute price/items properly.
- [ ] Ensure template shows correct packages count and loading state.
- [ ] Run `npm test`/`ng build` (or equivalent) to verify TypeScript compilation.

