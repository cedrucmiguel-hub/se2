import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Middleware to verify authentication
async function verifyAuth(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return null;
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  
  return user;
}

// Health check endpoint
app.get("/make-server-e179288f/health", (c) => {
  return c.json({ status: "ok" });
});

// ===== AUTH ENDPOINTS =====

// Sign up endpoint
app.post("/make-server-e179288f/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name, role } = body;

    if (!email || !password || !name || !role) {
      return c.json({ error: "Email, password, name, and role are required" }, 400);
    }

    if (role !== 'admin' && role !== 'staff') {
      return c.json({ error: "Role must be 'admin' or 'staff'" }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Error creating user during signup:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store additional user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role,
    });

    // If staff, create default permissions
    if (role === 'staff') {
      await kv.set(`permissions:${data.user.id}`, {
        user_id: data.user.id,
        can_add_product: false,
        can_edit_product: false,
        can_delete_product: false,
        can_add_item: false,
        can_delete_item: false,
      });
    }

    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log('Server error during signup:', error);
    return c.json({ error: 'Server error during signup' }, 500);
  }
});

// Login endpoint with role validation
app.post("/make-server-e179288f/login", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, role } = body;

    if (!email || !password || !role) {
      return c.json({ error: "Email, password, and role are required" }, 400);
    }

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log('Error signing in user:', error);
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    // Get user metadata to check role
    const userRole = data.user.user_metadata?.role;
    
    if (userRole !== role) {
      console.log(`Role mismatch: expected ${role}, got ${userRole}`);
      return c.json({ error: "Selected role does not match this account." }, 403);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({ 
      success: true, 
      access_token: data.session.access_token,
      user: userData || {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name,
        role: userRole,
      }
    });
  } catch (error) {
    console.log('Server error during login:', error);
    return c.json({ error: 'Server error during login' }, 500);
  }
});

// Get current user
app.get("/make-server-e179288f/me", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const userData = await kv.get(`user:${user.id}`);
  
  return c.json({ 
    user: userData || {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name,
      role: user.user_metadata?.role,
    }
  });
});

// ===== USER MANAGEMENT ENDPOINTS =====

// Get all staff users (Admin only)
app.get("/make-server-e179288f/staff", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const currentUser = await kv.get(`user:${user.id}`);
  if (currentUser?.role !== 'admin') {
    return c.json({ error: "Admin access required" }, 403);
  }

  // Get all users and filter staff
  const allUsers = await kv.getByPrefix('user:');
  const staffUsers = allUsers.filter((u: any) => u.role === 'staff');

  // Get permissions for each staff member
  const staffWithPermissions = await Promise.all(
    staffUsers.map(async (staff: any) => {
      const permissions = await kv.get(`permissions:${staff.id}`);
      return {
        ...staff,
        permissions: permissions || {
          can_add_product: false,
          can_edit_product: false,
          can_delete_product: false,
          can_add_item: false,
          can_delete_item: false,
        }
      };
    })
  );

  return c.json({ staff: staffWithPermissions });
});

// Update staff permissions (Admin only)
app.put("/make-server-e179288f/staff/:staffId/permissions", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const currentUser = await kv.get(`user:${user.id}`);
  if (currentUser?.role !== 'admin') {
    return c.json({ error: "Admin access required" }, 403);
  }

  const staffId = c.req.param('staffId');
  const body = await c.req.json();

  await kv.set(`permissions:${staffId}`, {
    user_id: staffId,
    ...body,
  });

  return c.json({ success: true });
});

// Get user permissions
app.get("/make-server-e179288f/permissions", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const userData = await kv.get(`user:${user.id}`);
  
  if (userData?.role === 'admin') {
    return c.json({ 
      permissions: {
        can_add_product: true,
        can_edit_product: true,
        can_delete_product: true,
        can_add_item: true,
        can_delete_item: true,
      }
    });
  }

  const permissions = await kv.get(`permissions:${user.id}`);
  return c.json({ 
    permissions: permissions || {
      can_add_product: false,
      can_edit_product: false,
      can_delete_product: false,
      can_add_item: false,
      can_delete_item: false,
    }
  });
});

// ===== PRODUCT ENDPOINTS =====

// Get all products
app.get("/make-server-e179288f/products", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const products = await kv.getByPrefix('product:');
  return c.json({ products: products || [] });
});

// Get product by ID
app.get("/make-server-e179288f/products/:id", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const productId = c.req.param('id');
  const product = await kv.get(`product:${productId}`);
  
  if (!product) {
    return c.json({ error: "Product not found" }, 404);
  }

  return c.json({ product });
});

// Add product
app.post("/make-server-e179288f/products", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const body = await c.req.json();
  const productId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const product = {
    id: productId,
    name: body.name,
    size: body.size,
    category: body.category,
    price: body.price,
    image_url: body.image_url || '',
    created_at: new Date().toISOString(),
  };

  await kv.set(`product:${productId}`, product);

  return c.json({ success: true, product });
});

// Update product
app.put("/make-server-e179288f/products/:id", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const productId = c.req.param('id');
  const body = await c.req.json();
  
  const existingProduct = await kv.get(`product:${productId}`);
  if (!existingProduct) {
    return c.json({ error: "Product not found" }, 404);
  }

  const updatedProduct = {
    ...existingProduct,
    ...body,
    updated_at: new Date().toISOString(),
  };

  await kv.set(`product:${productId}`, updatedProduct);

  return c.json({ success: true, product: updatedProduct });
});

// Delete product
app.delete("/make-server-e179288f/products/:id", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const productId = c.req.param('id');
  await kv.del(`product:${productId}`);

  return c.json({ success: true });
});

// ===== INVENTORY ENDPOINTS =====

// Get daily inventory for a specific date
app.get("/make-server-e179288f/inventory/:date", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const date = c.req.param('date');
  const inventoryItems = await kv.getByPrefix(`inventory:${date}:`);

  return c.json({ inventory: inventoryItems || [] });
});

// Get inventory for a specific product on a specific date
app.get("/make-server-e179288f/inventory/:date/:productId", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const date = c.req.param('date');
  const productId = c.req.param('productId');
  
  const inventory = await kv.get(`inventory:${date}:${productId}`);
  
  if (!inventory) {
    // Return default values if no inventory exists
    return c.json({ 
      inventory: {
        date,
        product_id: productId,
        beg: 0,
        in: 0,
        out: 0,
        total: 0,
        end: 0,
      }
    });
  }

  return c.json({ inventory });
});

// Update inventory for a specific date and product
app.put("/make-server-e179288f/inventory/:date/:productId", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const date = c.req.param('date');
  const productId = c.req.param('productId');
  const body = await c.req.json();

  // Calculate totals
  const beg = body.beg || 0;
  const inQty = body.in || 0;
  const out = body.out || 0;
  const total = beg + inQty;
  const end = total - out;

  if (end < 0) {
    return c.json({ error: "Stock out cannot exceed total stock" }, 400);
  }

  const inventory = {
    date,
    product_id: productId,
    beg,
    in: inQty,
    out,
    total,
    end,
    updated_at: new Date().toISOString(),
  };

  await kv.set(`inventory:${date}:${productId}`, inventory);

  return c.json({ success: true, inventory });
});

// Get dashboard metrics
app.get("/make-server-e179288f/dashboard/metrics", async (c) => {
  const user = await verifyAuth(c.req.raw);
  
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const date = c.req.query('date');
  
  if (!date) {
    return c.json({ error: "Date parameter is required" }, 400);
  }

  const products = await kv.getByPrefix('product:');
  const inventoryItems = await kv.getByPrefix(`inventory:${date}:`);

  const totalProducts = products.length;
  const totalItems = inventoryItems.reduce((sum: number, item: any) => sum + (item.end || 0), 0);
  const totalStockIn = inventoryItems.reduce((sum: number, item: any) => sum + (item.in || 0), 0);
  const totalStockOut = inventoryItems.reduce((sum: number, item: any) => sum + (item.out || 0), 0);

  return c.json({
    totalProducts,
    totalItems,
    totalStockIn,
    totalStockOut,
  });
});

Deno.serve(app.fetch);
