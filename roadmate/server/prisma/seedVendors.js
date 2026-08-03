const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const initialVendors = [
  { id:"V001", name:"Rajesh Kumar",    business:"Kumar Auto Works",          mobile:"9876543210", city:"Mumbai",    area:"Andheri",       address:"12, MG Road, Andheri East, Mumbai - 400069",      service:"Garage",           rating:4.8, bookings:342, revenue:284000, status:"active",    email:"rajesh@kumar.com" },
  { id:"V002", name:"Suresh Mehta",    business:"Mehta Towing Services",     mobile:"9765432109", city:"Pune",      area:"Wakad",         address:"45, Hinjewadi Road, Wakad, Pune - 411057",        service:"Towing",           rating:4.5, bookings:198, revenue:176000, status:"pending",   email:"suresh@mehta.com" },
  { id:"V003", name:"Priya Sharma",    business:"Shine Car Wash",            mobile:"9654321098", city:"Bangalore", area:"Koramangala",   address:"8, 80 Feet Rd, Koramangala 4th Block, BLR - 560034",service:"Car Wash",        rating:4.9, bookings:521, revenue:312000, status:"active",    email:"priya@shine.com" },
  { id:"V004", name:"Amit Patel",      business:"Patel Garage & Service",    mobile:"9543210987", city:"Ahmedabad", area:"Navrangpura",   address:"22, CG Road, Navrangpura, Ahmedabad - 380009",     service:"Garage",           rating:4.2, bookings:167, revenue:148000, status:"suspended", email:"amit@patel.com" },
  { id:"V005", name:"Kavitha Nair",    business:"Nair Battery Solutions",    mobile:"9432109876", city:"Hyderabad", area:"Banjara Hills", address:"15, Road No 12, Banjara Hills, Hyderabad - 500034", service:"Service Center",  rating:4.7, bookings:289, revenue:234000, status:"active",    email:"kavitha@nair.com" },
  { id:"V006", name:"Mohammed Ali",    business:"Ali PUC Center",            mobile:"9321098765", city:"Chennai",   area:"T. Nagar",      address:"3, Usman Road, T. Nagar, Chennai - 600017",        service:"PUC",              rating:4.6, bookings:445, revenue:198000, status:"pending",   email:"ali@puc.com" },
  { id:"V007", name:"Deepika Reddy",   business:"Reddy Battery Hub",         mobile:"9210987654", city:"Hyderabad", area:"Gachibowli",    address:"Plot 42, HITEC City, Gachibowli, Hyderabad - 500032",service:"Service Center", rating:4.4, bookings:213, revenue:187000, status:"active",    email:"deepika@reddy.com" },
  { id:"V008", name:"Sanjay Verma",    business:"Verma Tyre & Wheel",        mobile:"9109876543", city:"Delhi",     area:"Dwarka",        address:"Block 7, Sector 10, Dwarka, New Delhi - 110075",   service:"Garage",           rating:4.3, bookings:178, revenue:156000, status:"active",    email:"sanjay@verma.com" },
  { id:"V009", name:"Anitha Krishnan", business:"Krishnan Denting Studio",   mobile:"9098765432", city:"Chennai",   area:"Adyar",         address:"24, LB Road, Adyar, Chennai - 600020",             service:"Denting & Painting",rating:4.7,bookings:134, revenue:198000, status:"active",    email:"anitha@krishnan.com" },
  { id:"V010", name:"Ravi Shankar",    business:"Shankar Insurance Point",   mobile:"8987654321", city:"Bangalore", area:"Whitefield",    address:"Shop 5, ITPL Main Rd, Whitefield, BLR - 560066",   service:"Service Center",   rating:4.6, bookings:89,  revenue:567000, status:"active",    email:"ravi@shankar.com" },
];

async function main() {
  console.log('Seeding vendors...');
  
  const hashedPassword = await bcrypt.hash('Password@123', 10);
  
  for (const v of initialVendors) {
    // 1. Clean up old user if exists
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: v.email },
          { phone: v.mobile }
        ]
      }
    });
    
    if (existing) {
      console.log(`Deleting old user with email ${v.email}...`);
      await prisma.user.delete({ where: { id: existing.id } });
    }
    
    // 2. Map status values
    let userStatus = 'PENDING';
    let approvalStatus = 'PENDING_APPROVAL';
    
    if (v.status === 'active') {
      userStatus = 'ACTIVE';
      approvalStatus = 'APPROVED';
    } else if (v.status === 'suspended') {
      userStatus = 'SUSPENDED';
      approvalStatus = 'SUSPENDED';
    }
    
    // 3. Create user and profile in transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: v.email,
          phone: v.mobile,
          password: hashedPassword,
          role: 'VENDOR',
          status: userStatus,
        }
      });
      
      const profile = await tx.vendorProfile.create({
        data: {
          userId: user.id,
          businessName: v.business,
          ownerName: v.name,
          approvalStatus: approvalStatus,
          address: v.address,
        }
      });
      
      return { user, profile };
    });
    
    console.log(`Created vendor user: ${result.user.email} (Profile ID: ${result.profile.id})`);
    
    // 4. Create dummy documents for this vendor in FileAsset
    const documentTypes = ['Aadhaar Card', 'PAN Card', 'GST Certificate', 'Business License'];
    for (const docType of documentTypes) {
      await prisma.fileAsset.create({
        data: {
          publicId: `${result.user.id}_${docType.replace(/\s+/g, '_')}_seed`,
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          resourceType: 'DOCUMENT',
          uploadedById: result.user.id
        }
      });
    }
    
    console.log(`  Added verification documents for ${result.user.email}`);
  }
  
  console.log('Vendors seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
