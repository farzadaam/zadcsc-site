-- 2026-12-11: tyre specs (UTQG, GSO label, origin, label photo, source)
ALTER TABLE tires ADD COLUMN origin TEXT;
ALTER TABLE tires ADD COLUMN treadwear TEXT;
ALTER TABLE tires ADD COLUMN traction TEXT;
ALTER TABLE tires ADD COLUMN temperature TEXT;
ALTER TABLE tires ADD COLUMN lbl_fuel TEXT;
ALTER TABLE tires ADD COLUMN lbl_wet TEXT;
ALTER TABLE tires ADD COLUMN lbl_noise TEXT;
ALTER TABLE tires ADD COLUMN label_img TEXT;
ALTER TABLE tires ADD COLUMN spec_src TEXT;

-- researched UTQG values: only where a source gives them for this exact model (and size where they differ); LT/C/flotation sizes skipped; only fills empty rows
-- Yokohama Geolandar A/T G015
UPDATE tires SET treadwear='600', traction='A', temperature='B', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20A%2FT%20G015&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G015','P G015') AND sizeText='215/65R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar A/T G015
UPDATE tires SET treadwear='600', traction='A', temperature='B', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20A%2FT%20G015&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G015','P G015') AND sizeText='285/65R17' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar A/T G015
UPDATE tires SET treadwear='600', traction='A', temperature='B', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20A%2FT%20G015&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G015','P G015') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('215/65R16','285/65R17','LT235/75R15','LT225/75R16','LT265/70R17','275/60R20') AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar A/T4 G018
UPDATE tires SET treadwear='660', traction='A', temperature='B', spec_src='https://www.tires-easy.com/265-70-18/yokohama-tires/geolandar-a-t-4/tirecode/110101924' WHERE brand='Yokohama' AND pattern IN ('G018') AND sizeText='265/70R18' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar H/T G056
UPDATE tires SET treadwear='720', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20H%2FT%20G056&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G056') AND sizeText='275/70R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar H/T G056
UPDATE tires SET treadwear='720', traction='A', temperature='B', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20H%2FT%20G056&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G056') AND sizeText='265/75R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar H/T G056
UPDATE tires SET treadwear='720', traction='A', temperature='B', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20H%2FT%20G056&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G056') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar X-CV G057
UPDATE tires SET treadwear='520', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20X-CV&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G057') AND sizeText='275/40R20' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar CV G058
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20CV%20G058&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G058') AND sizeText='215/70R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar CV G058
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20CV%20G058&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G058') AND sizeText='225/70R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar CV G058
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20CV%20G058&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G058') AND sizeText='235/70R16' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar CV G058
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20CV%20G058&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G058') AND sizeText='225/55R18' AND (treadwear IS NULL OR treadwear='');
-- Yokohama Geolandar CV G058
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Yokohama&tireModel=Geolandar%20CV%20G058&isSEO=true' WHERE brand='Yokohama' AND pattern IN ('G058') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('215/70R16','225/70R16','235/70R16','225/55R18','275/60R20') AND (treadwear IS NULL OR treadwear='');
-- Bridgestone Turanza T005
UPDATE tires SET treadwear='320', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Bridgestone&tireModel=Turanza%20T005&isSEO=true' WHERE brand='Bridgestone' AND pattern IN ('T005') AND sizeText='245/45R18' AND (treadwear IS NULL OR treadwear='');
-- Bridgestone Turanza T005
UPDATE tires SET treadwear='320', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Bridgestone&tireModel=Turanza%20T005&isSEO=true' WHERE brand='Bridgestone' AND pattern IN ('T005') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('245/45R18','245/75R17') AND (treadwear IS NULL OR treadwear='');
-- Bridgestone Turanza ER33
UPDATE tires SET treadwear='140', traction='A', temperature='A', spec_src='https://www.tires-easy.com/235-45-18/bridgestone-tires/turanza-er33/tirecode/025110' WHERE brand='Bridgestone' AND pattern IN ('94Y ER33') AND sizeText='235/45R18' AND (treadwear IS NULL OR treadwear='');
-- Bridgestone Dueler H/T 684 II
UPDATE tires SET treadwear='360', traction='B', temperature='B', spec_src='https://www.firestonecompleteautocare.com/tires/brands/bridgestone/duelerht684ii/30456' WHERE brand='Bridgestone' AND pattern IN ('D684') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Dunlop Grandtrek PT2A
UPDATE tires SET treadwear='360', traction='A', temperature='A', spec_src='https://www.tirerack.com/tires/Spec.jsp?tireMake=Dunlop&tireModel=Grandtrek%20PT2A&isSEO=true' WHERE brand='Dunlop' AND pattern IN ('PT2A') AND sizeText='285/50R20' AND (treadwear IS NULL OR treadwear='');
-- Continental CrossContact LX Sport
UPDATE tires SET treadwear='480', traction='A', temperature='A', spec_src='https://www.tires-easy.com/275-45-21/continental-tires/crosscontact-lx-sport/tirecode/03595080000' WHERE brand='Continental' AND pattern IN ('CCLX SPORT') AND sizeText='275/45R21' AND (treadwear IS NULL OR treadwear='');
-- Continental CrossContact LX Sport
UPDATE tires SET treadwear='480', traction='A', temperature='A', spec_src='https://www.tires-easy.com/275-45-21/continental-tires/crosscontact-lx-sport/tirecode/03595080000' WHERE brand='Continental' AND pattern IN ('CCLX SPORT') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('275/45R21') AND (treadwear IS NULL OR treadwear='');
-- Toyo Open Country U/T
UPDATE tires SET treadwear='640', traction='A', temperature='B', spec_src='https://www.pitstoparabia.com/en/tyres/toyo-open-country-ut-n-265-70-r17-115-h' WHERE brand='Toyo' AND pattern IN ('OPUT') AND sizeText='265/70R17' AND (treadwear IS NULL OR treadwear='');
-- Toyo Open Country H/T II
UPDATE tires SET treadwear='740', traction='A', temperature='B', spec_src='https://www.tires-easy.com/265-70-16/toyo-tires/open-country-h-t-ii/tirecode/364510' WHERE brand='Toyo' AND pattern IN ('OPH2G') AND sizeText='265/75R16' AND (treadwear IS NULL OR treadwear='');
-- Toyo Open Country H/T II
UPDATE tires SET treadwear='740', traction='A', temperature='A', spec_src='https://www.tires-easy.com/265-70-16/toyo-tires/open-country-h-t-ii/tirecode/364510' WHERE brand='Toyo' AND pattern IN ('OPH2G') AND sizeText='245/65R17' AND (treadwear IS NULL OR treadwear='');
-- Toyo Open Country H/T II
UPDATE tires SET treadwear='740', traction='A', temperature='B', spec_src='https://www.tires-easy.com/265-70-16/toyo-tires/open-country-h-t-ii/tirecode/364510' WHERE brand='Toyo' AND pattern IN ('OPH2G') AND sizeText='265/70R18' AND (treadwear IS NULL OR treadwear='');
-- Toyo Open Country A/T III
UPDATE tires SET treadwear='600', traction='A', temperature='B', spec_src='https://www.tires-easy.com/245-60-17/toyo-tires/open-country-a-t-iii/tirecode/357470' WHERE brand='Toyo' AND pattern IN ('OPA3G','OPA3') AND sizeText='265/70R17' AND (treadwear IS NULL OR treadwear='');
-- Toyo Proxes R35
UPDATE tires SET treadwear='300', traction='A', temperature='A', spec_src='https://www.discounttire.com/buy-tires/toyo-tire-proxes-r35/p/39744' WHERE brand='Toyo' AND pattern IN ('PXR35') AND sizeText='215/55R17' AND (treadwear IS NULL OR treadwear='');
-- Toyo Proxes Sport SUV
UPDATE tires SET treadwear='240', traction='AA', temperature='A', spec_src='https://wheelwiz.ca/products/t-131480' WHERE brand='Toyo' AND pattern IN ('PXSPS') AND sizeText='235/55R18' AND (treadwear IS NULL OR treadwear='');
-- Kumho Crugen HT51
UPDATE tires SET treadwear='720', traction='A', temperature='A', spec_src='https://www.tires-easy.com/245-70-16/kumho-tires/crugen-ht51/tirecode/2230883' WHERE brand='Kumho' AND pattern IN ('HT51') AND sizeText='245/70R16' AND (treadwear IS NULL OR treadwear='');
-- Kumho Crugen HT51
UPDATE tires SET treadwear='720', traction='A', temperature='A', spec_src='https://www.tires-easy.com/245-70-16/kumho-tires/crugen-ht51/tirecode/2230883' WHERE brand='Kumho' AND pattern IN ('HT51') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Kumho Crugen HT51
UPDATE tires SET treadwear='720', traction='A', temperature='A', spec_src='https://www.tires-easy.com/245-70-16/kumho-tires/crugen-ht51/tirecode/2230883' WHERE brand='Kumho' AND pattern IN ('HT51') AND sizeText='275/60R20' AND (treadwear IS NULL OR treadwear='');
-- Kumho Crugen HT51
UPDATE tires SET treadwear='720', traction='A', temperature='A', spec_src='https://www.tires-easy.com/245-70-16/kumho-tires/crugen-ht51/tirecode/2230883' WHERE brand='Kumho' AND pattern IN ('HT51') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('245/70R16','265/65R17','275/60R20','205/65R16') AND (treadwear IS NULL OR treadwear='');
-- Kumho Road Venture AT52
UPDATE tires SET treadwear='680', traction='A', temperature='A', spec_src='https://www.tires-easy.com/265-65-18/kumho-tires/road-venture-at52/tirecode/2283843' WHERE brand='Kumho' AND pattern IN ('AT52') AND sizeText='245/75R16' AND (treadwear IS NULL OR treadwear='');
-- Kumho Road Venture AT52
UPDATE tires SET treadwear='680', traction='A', temperature='A', spec_src='https://www.tires-easy.com/265-65-18/kumho-tires/road-venture-at52/tirecode/2283843' WHERE brand='Kumho' AND pattern IN ('AT52') AND sizeText='265/65R18' AND (treadwear IS NULL OR treadwear='');
-- Kumho Road Venture AT52
UPDATE tires SET treadwear='680', traction='A', temperature='A', spec_src='https://www.tires-easy.com/265-65-18/kumho-tires/road-venture-at52/tirecode/2283843' WHERE brand='Kumho' AND pattern IN ('AT52') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('245/75R16','265/65R18','205/65R16') AND (treadwear IS NULL OR treadwear='');
-- Kumho Crugen HP91
UPDATE tires SET treadwear='420', traction='A', temperature='A', spec_src='https://www.quattrotires.com/tires/crugen-hp91-1/29541' WHERE brand='Kumho' AND pattern IN ('HP91') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Marshal Matrac MU12
UPDATE tires SET treadwear='320', traction='AA', temperature='A', spec_src='https://www.pitstoparabia.com/ar/tyres/brands/marshal/matrac-mu12' WHERE brand='Marshal' AND pattern IN ('MU12') AND sizeText='225/50R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX RH5
UPDATE tires SET treadwear='640', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx-rh5/tirecode/12695NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX','HTX','ROHTXRH5') AND sizeText='245/60R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX RH5
UPDATE tires SET treadwear='640', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx-rh5/tirecode/12695NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX','HTX','ROHTXRH5') AND sizeText='265/60R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX RH5
UPDATE tires SET treadwear='640', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx-rh5/tirecode/12695NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX','HTX','ROHTXRH5') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('245/60R18','265/60R18') AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX2
UPDATE tires SET treadwear='700', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx2/tirecode/17993NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX2','HTX2','ROADIAN HTX2') AND sizeText='265/70R16' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX2
UPDATE tires SET treadwear='700', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx2/tirecode/17993NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX2','HTX2','ROADIAN HTX2') AND sizeText='235/65R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX2
UPDATE tires SET treadwear='700', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx2/tirecode/17993NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX2','HTX2','ROADIAN HTX2') AND sizeText='245/65R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX2
UPDATE tires SET treadwear='700', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx2/tirecode/17993NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX2','HTX2','ROADIAN HTX2') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian HTX2
UPDATE tires SET treadwear='700', traction='A', temperature='A', spec_src='https://www.tires-easy.com/255-65-16/nexen-tires/roadian-htx2/tirecode/17993NXK' WHERE brand='Nexen' AND pattern IN ('ROHTX2','HTX2','ROADIAN HTX2') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('265/70R16','235/65R18','245/65R17','265/65R17') AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian GTX
UPDATE tires SET treadwear='680', traction='A', temperature='A', spec_src='https://www.tires-easy.com/265-55-20/nexen-tires/roadian-gtx/tirecode/19038NXK' WHERE brand='Nexen' AND pattern IN ('RO GTX') AND sizeText='265/55R20' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian AT Pro RA8
UPDATE tires SET treadwear='560', traction='A', temperature='B', spec_src='https://www.tires-easy.com/275-60-20/nexen-tires/roadian-at-pro-ra8/tirecode/13121NXK' WHERE brand='Nexen' AND pattern IN ('RO PRO','PRO','ATPRO') AND sizeText='285/70R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian AT Pro RA8
UPDATE tires SET treadwear='560', traction='A', temperature='B', spec_src='https://www.tires-easy.com/275-60-20/nexen-tires/roadian-at-pro-ra8/tirecode/13121NXK' WHERE brand='Nexen' AND pattern IN ('RO PRO','PRO','ATPRO') AND sizeText='265/70R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian AT Pro RA8
UPDATE tires SET treadwear='560', traction='A', temperature='B', spec_src='https://www.tires-easy.com/275-60-20/nexen-tires/roadian-at-pro-ra8/tirecode/13121NXK' WHERE brand='Nexen' AND pattern IN ('RO PRO','PRO','ATPRO') AND sizeText='275/60R20' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian AT Pro RA8
UPDATE tires SET treadwear='560', traction='A', temperature='B', spec_src='https://www.tires-easy.com/275-60-20/nexen-tires/roadian-at-pro-ra8/tirecode/13121NXK' WHERE brand='Nexen' AND pattern IN ('RO PRO','PRO','ATPRO') AND sizeText='245/70R16' AND (treadwear IS NULL OR treadwear='');
-- Nexen Roadian AT Pro RA8
UPDATE tires SET treadwear='560', traction='A', temperature='B', spec_src='https://www.tires-easy.com/275-60-20/nexen-tires/roadian-at-pro-ra8/tirecode/13121NXK' WHERE brand='Nexen' AND pattern IN ('RO PRO','PRO','ATPRO') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('285/70R17','265/70R17','275/60R20','245/70R16') AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera Supreme (passenger)
UPDATE tires SET treadwear='580', traction='A', temperature='A', spec_src='https://quattrotires.com/tires/nfera-supreme/42979' WHERE brand='Nexen' AND pattern IN ('NFSUPREME','NF SUPREME','NFSUPRE','NFSUPREM','SUPREME') AND sizeText='225/50R17' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera Supreme (passenger)
UPDATE tires SET treadwear='580', traction='A', temperature='A', spec_src='https://quattrotires.com/tires/nfera-supreme/42979' WHERE brand='Nexen' AND pattern IN ('NFSUPREME','NF SUPREME','NFSUPRE','NFSUPREM','SUPREME') AND sizeText='235/50R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera Supreme (passenger)
UPDATE tires SET treadwear='580', traction='A', temperature='A', spec_src='https://quattrotires.com/tires/nfera-supreme/42979' WHERE brand='Nexen' AND pattern IN ('NFSUPREME','NF SUPREME','NFSUPRE','NFSUPREM','SUPREME') AND sizeText='245/40R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera Supreme (passenger)
UPDATE tires SET treadwear='580', traction='A', temperature='A', spec_src='https://quattrotires.com/tires/nfera-supreme/42979' WHERE brand='Nexen' AND pattern IN ('NFSUPREME','NF SUPREME','NFSUPRE','NFSUPREM','SUPREME') AND sizeText='225/40R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera SU1
UPDATE tires SET treadwear='300', traction='AA', temperature='A', spec_src='https://usautoforce.com/wp-content/uploads/2025/03/Nexen_Product_Showcase.pdf.pdf' WHERE brand='Nexen' AND pattern IN ('NFERA SU1','NFERASU1','NFERSU1','NEFRASU') AND sizeText='245/40R20' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera SU1
UPDATE tires SET treadwear='300', traction='AA', temperature='A', spec_src='https://usautoforce.com/wp-content/uploads/2025/03/Nexen_Product_Showcase.pdf.pdf' WHERE brand='Nexen' AND pattern IN ('NFERA SU1','NFERASU1','NFERSU1','NEFRASU') AND sizeText='225/45R19' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera SU1
UPDATE tires SET treadwear='300', traction='AA', temperature='A', spec_src='https://usautoforce.com/wp-content/uploads/2025/03/Nexen_Product_Showcase.pdf.pdf' WHERE brand='Nexen' AND pattern IN ('NFERA SU1','NFERASU1','NFERSU1','NEFRASU') AND sizeText='245/45R20' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera SU1
UPDATE tires SET treadwear='300', traction='AA', temperature='A', spec_src='https://usautoforce.com/wp-content/uploads/2025/03/Nexen_Product_Showcase.pdf.pdf' WHERE brand='Nexen' AND pattern IN ('NFERA SU1','NFERASU1','NFERSU1','NEFRASU') AND sizeText='265/35R18' AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera SU1
UPDATE tires SET treadwear='300', traction='AA', temperature='A', spec_src='https://usautoforce.com/wp-content/uploads/2025/03/Nexen_Product_Showcase.pdf.pdf' WHERE brand='Nexen' AND pattern IN ('NFERA SU1','NFERASU1','NFERSU1','NEFRASU') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('245/40R20','225/45R19','245/45R20','265/35R18') AND (treadwear IS NULL OR treadwear='');
-- Nexen N'Fera RU5
UPDATE tires SET treadwear='500', traction='A', temperature='A', spec_src='https://tiresize.com/tires/Nexen/N-Fera-RU5.htm' WHERE brand='Nexen' AND pattern IN ('NFERA RU5') AND sizeText='255/55R20' AND (treadwear IS NULL OR treadwear='');
-- Habilead PracticalMax H/T RS21
UPDATE tires SET treadwear='540', traction='A', temperature='A', spec_src='https://www.pitstoparabia.com/en/tyres/habilead-practicalmax-ht-rs21-n-265-70-r17-115-h' WHERE brand='Habilead' AND pattern IN ('RS21') AND sizeText='265/70R17' AND (treadwear IS NULL OR treadwear='');
-- Habilead PracticalMax H/T RS21
UPDATE tires SET treadwear='540', traction='A', temperature='A', spec_src='https://www.pitstoparabia.com/en/tyres/habilead-practicalmax-ht-rs21-n-265-70-r17-115-h' WHERE brand='Habilead' AND pattern IN ('RS21') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('265/70R17') AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='215/55R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='225/40R18' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='235/40R18' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='245/40R18' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='225/45R18' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Roadster R02
UPDATE tires SET treadwear='380', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/rydanz?page=5' WHERE brand='Rydanz' AND pattern IN ('R02') AND sizeText='255/35R20' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Reac R05
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/reac-r05-215-60r16-440aa-95v-cp050600018-2168' WHERE brand='Rydanz' AND pattern IN ('R05') AND sizeText='215/60R16' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Reac R05
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://www.lacroixtuning.com/reac-r05-215-60r16-440aa-95v-cp050600018-2168' WHERE brand='Rydanz' AND pattern IN ('R05') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('215/60R16') AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText='235/65R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText='285/65R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText='265/70R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText='275/70R18' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raleigh R06 (not Raptor)
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://ship.tires/tires/rydanz/raleigh-r06/llm.txt' WHERE brand='Rydanz' AND pattern IN ('R06') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('235/65R17','265/65R17','285/65R17','265/70R17','275/70R18') AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raptor R09 A/T
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://www.tiremart.com/rydanz-raptor-r09-a-t-265-65r17-112h-at-all-terrain-tire' WHERE brand='Rydanz' AND pattern IN ('R09') AND sizeText='265/65R17' AND (treadwear IS NULL OR treadwear='');
-- Rydanz Raptor R09 A/T
UPDATE tires SET treadwear='440', traction='A', temperature='A', spec_src='https://www.tiremart.com/rydanz-raptor-r09-a-t-265-65r17-112h-at-all-terrain-tire' WHERE brand='Rydanz' AND pattern IN ('R09') AND sizeText NOT LIKE 'LT%' AND sizeText NOT LIKE '%C' AND sizeText NOT LIKE '%x%' AND sizeText NOT IN ('265/65R17','LT285/75R16') AND (treadwear IS NULL OR treadwear='');
