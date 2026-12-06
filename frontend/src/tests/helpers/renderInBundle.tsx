import { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { AppearanceProvider } from "../../shared/appearance/AppearanceContext";

export type TestBundle = "desktop" | "mobile";

// mostra a rota atual, para os testes conferirem redirecionamentos
function LocationProbe(){

    const location = useLocation();

    return <span data-testid="location">{location.pathname + location.search}</span>;
}

// monta como o mount(root) do bundle, com MemoryRouter no lugar do BrowserRouter
export function renderInBundle(ui: ReactElement, bundle: TestBundle, route = "/"){
    return render(
        <MemoryRouter initialEntries={[route]}>
            <AppearanceProvider bundle={bundle}>
                {ui}
                <LocationProbe />
            </AppearanceProvider>
        </MemoryRouter>
    );
}
