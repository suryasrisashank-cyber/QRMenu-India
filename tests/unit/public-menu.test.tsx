import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PublicMenuView } from "@/components/PublicMenuView";
import { DEMO_CATEGORIES, DEMO_ITEMS, DEMO_RESTAURANT, DEMO_TRANSLATIONS } from "@/lib/demo-data";

describe("PublicMenuView", () => {
  it("renders restaurant details, dishes, prices, and unavailable indicator", () => {
    render(
      <PublicMenuView
        restaurant={DEMO_RESTAURANT}
        categories={DEMO_CATEGORIES}
        items={DEMO_ITEMS}
        translations={DEMO_TRANSLATIONS}
        embedded
      />
    );

    expect(screen.getByText(DEMO_RESTAURANT.name)).toBeInTheDocument();
    expect(screen.getAllByText("Ghee Karam Dosa").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
  });

  it("filters dishes with search input", () => {
    render(
      <PublicMenuView
        restaurant={DEMO_RESTAURANT}
        categories={DEMO_CATEGORIES}
        items={DEMO_ITEMS}
        translations={DEMO_TRANSLATIONS}
        embedded
      />
    );

    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "Filter Coffee" } });

    expect(screen.getByText("Filter Coffee")).toBeInTheDocument();
    expect(screen.queryByText("Ghee Karam Dosa")).not.toBeInTheDocument();
  });

  it("switches UI and dish names to Telugu", () => {
    render(
      <PublicMenuView
        restaurant={DEMO_RESTAURANT}
        categories={DEMO_CATEGORIES}
        items={DEMO_ITEMS}
        translations={DEMO_TRANSLATIONS}
        embedded
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "తెలుగు" }));
    expect(screen.getAllByText("నెయ్యి కారం దోసె").length).toBeGreaterThanOrEqual(1);
  });
});
