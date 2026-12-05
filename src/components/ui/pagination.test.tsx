/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { en } from "@/i18n/dictionaries/en";
import { Pagination } from "./pagination";

const hrefForPage = (page: number) => `/en/dashboard?state=TX&page=${page}`;

describe("Pagination", () => {
  it("links to the previous and next pages", () => {
    render(<Pagination page={2} totalPages={3} hrefForPage={hrefForPage} labels={en.pagination} />);

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/en/dashboard?state=TX&page=1",
    );
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/en/dashboard?state=TX&page=3",
    );
  });

  it("disables links at the edges", () => {
    render(<Pagination page={1} totalPages={2} hrefForPage={hrefForPage} labels={en.pagination} />);
    expect(screen.queryByRole("link", { name: "Previous" })).not.toBeInTheDocument();
    expect(screen.getByText("Previous")).toHaveAttribute("aria-disabled", "true");
  });

  it("renders nothing for a single page", () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} hrefForPage={hrefForPage} labels={en.pagination} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
