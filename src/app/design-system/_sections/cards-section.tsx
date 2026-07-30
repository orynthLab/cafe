import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { FoodCard } from "@/components/cards/food-card";
import { CategoryCard } from "@/components/cards/category-card";
import { OfferCard } from "@/components/cards/offer-card";
import { ReviewCard } from "@/components/cards/review-card";
import { GalleryCard } from "@/components/cards/gallery-card";
import { LoadingCard } from "@/components/cards/loading-card";

export function CardsSection() {
  return (
    <ShowcaseSection
      id="cards"
      title="Cards"
      description="Six specialized card layouts, all sharing one CardImagePlaceholder."
    >
      <ComponentDemo name="FoodCard">
        <FoodCard
          name="Butter Chicken"
          price="₹320"
          description="Slow-simmered tomato and butter gravy."
          badgeLabel="Popular"
          badgeVariant="spicy"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="CategoryCard">
        <CategoryCard name="Starters" itemCount={12} className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="OfferCard">
        <OfferCard
          title="Weekday Lunch Deal"
          description="Any main + a chai, Monday to Friday."
          discountLabel="20% off"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="ReviewCard">
        <ReviewCard
          reviewerName="Priya S."
          rating={5}
          text="Best butter chicken in the city, hands down."
          date="2 days ago"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="GalleryCard">
        <GalleryCard caption="The dining room" className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="LoadingCard">
        <LoadingCard className="max-w-xs" />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
