import config from '../data/sanity.json';

export const sanityConfig = config;
export const sanityContentQuery = `{
  "settings": *[_id == "siteSettings"][0]{..., "featuredGuideId": featuredGuide->id, "heroImage": heroImage{..., "src": asset->url}},
  "categories": *[_type == "category"],
  "brands": *[_type == "brand"],
  "machines": *[_type in ["newModel", "usedMachine"] && id != "silo-tank"]{..., "kind": select(_type == "newModel" => "new", "used"), "categoryId": category->id, "brandId": brand->id, "images": images[]{..., "src": asset->url, "originalFilename": asset->originalFilename, "dimensions": asset->metadata.dimensions}, "relatedEquipment": relatedEquipment[product->id != "silo-tank"]{"productId": product->id, relationship}, "brochure": brochure{..., "url": asset->url}},
  "articles": *[_type == "article"]{..., "cardImage": cardImage{"src": asset->url, alt, crop, "dimensions": asset->metadata.dimensions}, "relatedProductIds": relatedProducts[]->id, "relatedGuideIds": relatedGuides[]->id, "sections": sections[]{..., "blocks": blocks[]{..., "image": image{..., "src": asset->url}}}, "categoryId": category->id, "imageAlt": image.alt, "image": image.asset->url}
}`;
