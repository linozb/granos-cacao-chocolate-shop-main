-- Roles
CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Correos autorizados como administrador (solo servidor)
CREATE TABLE public.admin_emails (email text PRIMARY KEY);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES ('ventasincaicos@gmail.com');

CREATE OR REPLACE FUNCTION public.assign_admin_on_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email IS NOT NULL AND EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.assign_admin_on_signup() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created_assign_admin AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_admin_on_signup();

-- Categorías
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Productos
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  content text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) CHECK (price IS NULL OR price >= 0),
  image_url text,
  gallery text[] NOT NULL DEFAULT '{}',
  tag text,
  stock integer CHECK (stock IS NULL OR stock >= 0),
  featured boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_category_id_idx ON public.products (category_id);
-- Promociones
CREATE TABLE public.promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text,
  original_price numeric(10,2) CHECK (original_price IS NULL OR original_price >= 0),
  promo_price numeric(10,2) NOT NULL CHECK (promo_price >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Contenido y testimonios
CREATE TABLE public.site_content (key text PRIMARY KEY, value jsonb NOT NULL DEFAULT '{}'::jsonb);
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author text NOT NULL,
  body text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Pedidos
CREATE TYPE public.order_status AS ENUM ('pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado');
CREATE SEQUENCE public.order_code_seq START 1001;
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE DEFAULT ('INC-' || nextval('public.order_code_seq')),
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  delivery_method text NOT NULL,
  notes text NOT NULL DEFAULT '',
  total numeric(10,2) NOT NULL DEFAULT 0,
  status public.order_status NOT NULL DEFAULT 'pendiente',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX orders_status_idx ON public.orders (status);
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  promotion_id uuid REFERENCES public.promotions(id) ON DELETE SET NULL,
  name text NOT NULL,
  unit_price numeric(10,2),
  qty integer NOT NULL CHECK (qty > 0)
);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items (product_id);
CREATE INDEX order_items_promotion_id_idx ON public.order_items (promotion_id);

-- Grants
GRANT SELECT ON public.categories, public.products, public.promotions, public.site_content, public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.products, public.promotions, public.site_content, public.testimonials, public.orders, public.order_items TO authenticated;
GRANT ALL ON public.categories, public.products, public.promotions, public.site_content, public.testimonials, public.orders, public.order_items TO service_role;
GRANT USAGE ON SEQUENCE public.order_code_seq TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Lectura pública (solo lo activo)
CREATE POLICY "Public reads active categories" ON public.categories FOR SELECT TO anon USING (active);
CREATE POLICY "Public reads active products" ON public.products FOR SELECT TO anon USING (active);
CREATE POLICY "Public reads active promotions" ON public.promotions FOR SELECT TO anon USING (active);
CREATE POLICY "Public reads site content" ON public.site_content FOR SELECT TO anon USING (true);
CREATE POLICY "Public reads active testimonials" ON public.testimonials FOR SELECT TO anon USING (active);
CREATE POLICY "Signed-in reads categories" ON public.categories FOR SELECT TO authenticated USING (active OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Signed-in reads products" ON public.products FOR SELECT TO authenticated USING (active OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Signed-in reads promotions" ON public.promotions FOR SELECT TO authenticated USING (active OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Signed-in reads site content" ON public.site_content FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in reads testimonials" ON public.testimonials FOR SELECT TO authenticated USING (active OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read orders" ON public.orders FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read order items" ON public.order_items FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

-- Escritura solo administrador
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['categories','products','promotions','site_content','testimonials','orders','order_items'] LOOP
    EXECUTE format('CREATE POLICY "Admins insert %1$s" ON public.%1$I FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), ''admin'')))', t);
    EXECUTE format('CREATE POLICY "Admins update %1$s" ON public.%1$I FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), ''admin''))) WITH CHECK ((select public.has_role((select auth.uid()), ''admin'')))', t);
    EXECUTE format('CREATE POLICY "Admins delete %1$s" ON public.%1$I FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), ''admin'')))', t);
  END LOOP;
END $$;

-- Registrar pedido: calcula precios y valida stock en el servidor
CREATE OR REPLACE FUNCTION public.place_order(_customer jsonb, _items jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_order uuid; v_code text; v_total numeric(10,2) := 0;
  it jsonb; q integer; p public.products%ROWTYPE; pr public.promotions%ROWTYPE;
BEGIN
  IF _items IS NULL OR jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 OR jsonb_array_length(_items) > 40 THEN
    RAISE EXCEPTION 'EMPTY_ORDER';
  END IF;
  IF length(trim(coalesce(_customer->>'name',''))) < 2 OR length(trim(coalesce(_customer->>'phone',''))) < 6
     OR length(trim(coalesce(_customer->>'address',''))) < 3 OR length(trim(coalesce(_customer->>'city',''))) < 2
     OR length(trim(coalesce(_customer->>'delivery_method',''))) < 2 THEN
    RAISE EXCEPTION 'INVALID_CUSTOMER';
  END IF;
  INSERT INTO public.orders (customer_name, phone, address, city, delivery_method, notes)
  VALUES (left(trim(_customer->>'name'),120), left(trim(_customer->>'phone'),30), left(trim(_customer->>'address'),250),
          left(trim(_customer->>'city'),120), left(trim(_customer->>'delivery_method'),60), left(trim(coalesce(_customer->>'notes','')),600))
  RETURNING id, code INTO v_order, v_code;

  FOR it IN SELECT * FROM jsonb_array_elements(_items) LOOP
    q := (it->>'qty')::integer;
    IF q IS NULL OR q < 1 OR q > 99 THEN RAISE EXCEPTION 'INVALID_QTY'; END IF;
    IF it->>'kind' = 'promo' THEN
      SELECT * INTO pr FROM public.promotions WHERE id = (it->>'id')::uuid AND active
        AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now());
      IF NOT FOUND THEN RAISE EXCEPTION 'UNAVAILABLE:%', left(coalesce(it->>'name','una promoción'),80); END IF;
      INSERT INTO public.order_items (order_id, promotion_id, name, unit_price, qty) VALUES (v_order, pr.id, pr.name, pr.promo_price, q);
      v_total := v_total + pr.promo_price * q;
    ELSE
      SELECT * INTO p FROM public.products WHERE id = (it->>'id')::uuid AND active FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'UNAVAILABLE:%', left(coalesce(it->>'name','un producto'),80); END IF;
      IF p.stock IS NOT NULL AND p.stock < q THEN RAISE EXCEPTION 'NO_STOCK:%', trim(p.name || ' ' || p.content); END IF;
      IF p.stock IS NOT NULL THEN UPDATE public.products SET stock = stock - q WHERE id = p.id; END IF;
      INSERT INTO public.order_items (order_id, product_id, name, unit_price, qty) VALUES (v_order, p.id, trim(p.name || ' ' || p.content), p.price, q);
      v_total := v_total + coalesce(p.price, 0) * q;
    END IF;
  END LOOP;
  UPDATE public.orders SET total = v_total WHERE id = v_order;
  RETURN jsonb_build_object('code', v_code, 'total', v_total);
END $$;
REVOKE EXECUTE ON FUNCTION public.place_order(jsonb, jsonb) FROM public;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb, jsonb) TO anon, authenticated, service_role;

-- Devolver stock al cancelar (y descontarlo si se reactiva)
CREATE OR REPLACE FUNCTION public.restock_on_cancel()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'cancelado' AND OLD.status <> 'cancelado' THEN
    UPDATE public.products pr SET stock = pr.stock + s.qty
    FROM (SELECT product_id, sum(qty)::integer AS qty FROM public.order_items WHERE order_id = NEW.id AND product_id IS NOT NULL GROUP BY product_id) s
    WHERE pr.id = s.product_id AND pr.stock IS NOT NULL;
  ELSIF OLD.status = 'cancelado' AND NEW.status <> 'cancelado' THEN
    UPDATE public.products pr SET stock = greatest(0, pr.stock - s.qty)
    FROM (SELECT product_id, sum(qty)::integer AS qty FROM public.order_items WHERE order_id = NEW.id AND product_id IS NOT NULL GROUP BY product_id) s
    WHERE pr.id = s.product_id AND pr.stock IS NOT NULL;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.restock_on_cancel() FROM public, anon, authenticated;
CREATE TRIGGER orders_restock_on_cancel AFTER UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.restock_on_cancel();

-- Más vendidos (solo ids, de pedidos confirmados)
CREATE OR REPLACE FUNCTION public.best_sellers(_limit integer DEFAULT 4)
RETURNS TABLE (product_id uuid, units bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT oi.product_id, sum(oi.qty)::bigint AS units
  FROM public.order_items oi JOIN public.orders o ON o.id = oi.order_id
  JOIN public.products p ON p.id = oi.product_id AND p.active
  WHERE o.status IN ('confirmado','enviado','entregado')
  GROUP BY oi.product_id ORDER BY units DESC, oi.product_id LIMIT least(greatest(_limit, 1), 12)
$$;
REVOKE EXECUTE ON FUNCTION public.best_sellers(integer) FROM public;
GRANT EXECUTE ON FUNCTION public.best_sellers(integer) TO anon, authenticated, service_role;

-- Reporte de ventas (respeta permisos: solo el administrador ve pedidos)
CREATE OR REPLACE FUNCTION public.sales_report(_from timestamptz, _to timestamptz)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  WITH sold AS (
    SELECT * FROM public.orders WHERE status IN ('confirmado','enviado','entregado') AND created_at >= _from AND created_at < _to
  ), items AS (
    SELECT oi.*, c.name AS category_name FROM public.order_items oi JOIN sold s ON s.id = oi.order_id
    LEFT JOIN public.products p ON p.id = oi.product_id LEFT JOIN public.categories c ON c.id = p.category_id
  )
  SELECT jsonb_build_object(
    'revenue', (SELECT coalesce(sum(total), 0) FROM sold),
    'sold_orders', (SELECT count(*) FROM sold),
    'all_orders', (SELECT count(*) FROM public.orders WHERE created_at >= _from AND created_at < _to),
    'by_status', (SELECT coalesce(jsonb_object_agg(status, n), '{}'::jsonb) FROM (SELECT status, count(*) n FROM public.orders WHERE created_at >= _from AND created_at < _to GROUP BY status) x),
    'by_day', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d, 'orders', n, 'revenue', r) ORDER BY d), '[]'::jsonb)
               FROM (SELECT (created_at AT TIME ZONE 'America/Lima')::date AS d, count(*) n, sum(total) r FROM sold GROUP BY 1) x),
    'by_product', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', name, 'units', u, 'revenue', r) ORDER BY u DESC, name), '[]'::jsonb)
               FROM (SELECT name, sum(qty) u, sum(coalesce(unit_price,0) * qty) r FROM items GROUP BY name) x),
    'by_category', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', cn, 'units', u, 'revenue', r) ORDER BY r DESC, cn), '[]'::jsonb)
               FROM (SELECT coalesce(category_name, CASE WHEN promotion_id IS NOT NULL THEN 'Promociones' ELSE 'Sin categoría' END) cn, sum(qty) u, sum(coalesce(unit_price,0) * qty) r FROM items GROUP BY 1) x)
  )
$$;
REVOKE EXECUTE ON FUNCTION public.sales_report(timestamptz, timestamptz) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.sales_report(timestamptz, timestamptz) TO authenticated, service_role;

-- Datos iniciales (los mismos productos y precios de la tienda actual)
INSERT INTO public.categories (id, slug, name, image_url, sort_order) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'grageas', 'Grageas', '/__l5e/assets-v1/cd34cb25-e1a6-4150-a470-e742545776b5/mix-grageas.png', 1),
  ('00000000-0000-0000-0000-0000000000a2', 'chocolate-para-taza', 'Chocolate para taza', '/__l5e/assets-v1/adb4e181-d369-469b-afcf-b9517023caf1/tableta-200.png', 2),
  ('00000000-0000-0000-0000-0000000000a3', 'chocolates', 'Chocolates', NULL, 3),
  ('00000000-0000-0000-0000-0000000000a4', 'cafe', 'Café', '/__l5e/assets-v1/d1175efd-4565-4de7-a962-52bc985c2575/cafe-molido-500-v2.png', 4),
  ('00000000-0000-0000-0000-0000000000a5', 'miel', 'Miel', '/__l5e/assets-v1/7140d3fd-d5cb-4f26-a103-87d514f5fc35/miel-500.png', 5);

INSERT INTO public.products (slug, category_id, name, content, description, price, image_url, tag, featured, sort_order) VALUES
  ('grageas-de-cafe', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Café', '50 g', 'Bañadas con chocolate al 60% de cacao', 6, '/__l5e/assets-v1/26103ea4-75e3-4e39-a925-e07d2ac57dc0/gragea-cafe.png', NULL, false, 1),
  ('grageas-de-mani', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Maní', '50 g', 'Bañadas con chocolate al 60% de cacao', 5.5, '/__l5e/assets-v1/3d31794e-69d1-46ca-8eb6-506e0081a83d/gragea-mani.png', NULL, false, 2),
  ('grageas-de-almendras', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Almendras', '50 g', 'Bañadas con chocolate al 60% de cacao', 6, '/__l5e/assets-v1/96125414-21e0-46b4-a391-41bb1465abab/gragea-almendra.png', NULL, false, 3),
  ('grageas-de-arandanos', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Arándanos', '50 g', 'Bañadas con chocolate al 60% de cacao', 6, '/__l5e/assets-v1/588e4015-262e-4d6e-9a0f-25c4e1cb8bb3/gragea-arandano.png', NULL, false, 4),
  ('grageas-de-aguaymanto', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Aguaymanto', '50 g', 'Con chocolate al 60% de cacao', 6, '/__l5e/assets-v1/eedc8c0d-349b-4274-b750-d14e1e15a663/gragea-aguaymanto.png', NULL, false, 5),
  ('grageas-de-nibs', '00000000-0000-0000-0000-0000000000a1', 'Grageas de Nibs', '50 g', 'Con chocolate al 60% de cacao', 6.5, '/__l5e/assets-v1/8ff39dd5-65c3-4e82-bc75-868f19cf3604/nibs-nuevo.png', NULL, false, 6),
  ('mix-de-grageas', '00000000-0000-0000-0000-0000000000a1', 'Mix de Grageas', '100 g', 'Bañadas con chocolate al 60% de cacao', 11, '/__l5e/assets-v1/cd34cb25-e1a6-4150-a470-e742545776b5/mix-grageas.png', 'Ideal para regalar', true, 7),
  ('tableta-extra-familiar', '00000000-0000-0000-0000-0000000000a2', 'Tableta Extra Familiar', '200 g', 'Chocolate para taza 100% cacao. Rinde 5 litros (20–22 tazas)', 22, '/__l5e/assets-v1/adb4e181-d369-469b-afcf-b9517023caf1/tableta-200.png', 'Sin azúcar', true, 8),
  ('tableta-familiar', '00000000-0000-0000-0000-0000000000a2', 'Tableta Familiar', '100 g', 'Chocolate para taza 100% cacao. Rinde 2.5 litros (10–12 tazas)', 11, '/__l5e/assets-v1/fa72b48d-f1da-410c-a6af-7aca8d47fde2/tableta-100.png', 'Sin azúcar', false, 9),
  ('polvo-de-cacao', '00000000-0000-0000-0000-0000000000a2', 'Polvo de Cacao', '100% cacao', 'Cacao natural, sin aditivos', 18, '/__l5e/assets-v1/a7ca5cfa-dae1-456b-b108-373225d6e858/polvo-cacao.png', '100% natural', true, 10),
  ('cafe-tostado-molido-500-g', '00000000-0000-0000-0000-0000000000a4', 'Café Tostado Molido', '500 g', 'Café tostado y molido "para pasar"', 32, '/__l5e/assets-v1/d1175efd-4565-4de7-a962-52bc985c2575/cafe-molido-500-v2.png', NULL, true, 11),
  ('cafe-tostado-molido-250-g', '00000000-0000-0000-0000-0000000000a4', 'Café Tostado Molido', '250 g', 'Café tostado y molido "para pasar"', 16, '/__l5e/assets-v1/df4475af-871b-4031-8eaa-959fa88e0fd9/cafe-molido-nuevo.png', NULL, false, 12),
  ('miel-de-abeja-500-g', '00000000-0000-0000-0000-0000000000a5', 'Miel de Abeja', '500 g', 'Miel pura y natural, sin tratamiento industrial', 26, '/__l5e/assets-v1/7140d3fd-d5cb-4f26-a103-87d514f5fc35/miel-500.png', 'Pura', true, 13);

INSERT INTO public.promotions (name, description, image_url, original_price, promo_price) VALUES
  ('Combo Navideño', 'Tableta Extra Familiar 200 g + Mix de Grageas 100 g. Una chocolatada para toda la familia.', '/__l5e/assets-v1/adb4e181-d369-469b-afcf-b9517023caf1/tableta-200.png', 33, 30);

INSERT INTO public.site_content (key, value) VALUES ('home', jsonb_build_object(
  'hero', jsonb_build_object('eyebrow', 'Edición Navidad 2026', 'title', 'El auténtico sabor del cacao peruano', 'text', 'De nuestras tierras a la mesa de cada familia: cacao criollo orgánico, grageas al 60%, café de altura y miel pura.', 'image_url', '/__l5e/assets-v1/5a3b1b74-217f-4457-bcfb-30102a997b4d/cacao-hero.jpg'),
  'about', jsonb_build_object('title', 'Desde Tocache', 'text', 'Nuestro cacao nace en Tocache, San Martín. Compartimos nuestros productos de nuestras tierras a la mesa de cada familia: verdadero chocolate y sus derivados, desde 2023.'),
  'sections', jsonb_build_object('categories', true, 'featured', true, 'bestsellers', true, 'promotions', true, 'about', true, 'benefits', true, 'testimonials', true, 'faq', true)
));