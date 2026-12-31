# Uniform ordering

## Catalog setup

The storefront shows published products with uniform settings. Existing starter records stay in Medusa. For a fresh local demo, start from the seeded Medusa store, then run `pnpm exec medusa exec ./src/scripts/india.ts` followed by `pnpm exec medusa exec ./src/scripts/uniforms.ts` in the backend directory. India is the default region. The storefront takes orders in INR for Indian addresses only. The uniform script skips existing sample handles. Its styles, prices, fabrics and generated product images are examples. The default asset base is `http://localhost:9000/static`. Set `UNIFORM_ASSET_URL` before seeding to use a different public asset host.

In Products, open a garment and use **Uniform shop & embroidery**. Choose a front-facing thumbnail, a fixed material and a single Size option with one priced variant per size. Use the same unit price across sizes for the displayed per-piece price. The sample products do not track inventory. Enable inventory management in Medusa if stock should limit orders.

1. Enable the product and choose Tops or Bottoms.
2. Enter color names separated by commas. These are production instructions shared across the size variants. Put the color in the thumbnail first.
3. Drag the mark to the intended location or use the position sliders. Set the width and shape, then save.
4. Check the garment in the shop. The preview uses a 2 by 3 frame and preserves the thumbnail's aspect ratio. Positions are percentages of that frame. Keep the mark on the garment.

## Orders

The storefront accepts PNG, JPEG and WebP up to 500 KB. A batch shares one color, logo and note. Add a separate batch for another design. The backend records the placement and artwork on each selected size through Medusa's add-to-cart workflow. The original image is stored as a data URL in line metadata. Use small files and treat order exports as containing customer artwork. A placement preview does not generate a machine embroidery file or specify physical stitch dimensions.

Open **Production** for the active queue. Select an order number to see the size breakdown, notes, position, artwork download and timestamped stages. Accept the order, start work, mark it ready, then finish production. Use the regular Medusa order controls for payment, fulfillment, shipping and cancellation. The All and Finished filters show previous work.

## Local verification

- Open the shop and switch between All, Tops and Bottoms. Check that the sample trousers appear under Bottoms.
- Change the placement and palette for a garment. Refresh its product page and confirm the new settings.
- Add 8 S and 15 XL with artwork, then 8 S without artwork. Confirm the cart contains three lines and 31 pieces.
- Complete a local manual-payment checkout. Check the order in Production, download its logo and advance its stage. Reload and verify the history.
