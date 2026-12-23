// Made by scripts/train-kinds.mjs from training/ and subjects.js. Don't edit it by hand: change those, then "npm run train".
// Which common question or worry a line is: see kinds.js.
// One row per feature: its name, how rare it is, then a letter for the kind and a letter for the weight (z most for, Z most against).
export const MADE_FROM = '76b1fb448f07';
export const KINDS = ["after","already","annoy","burned","busy","catch","compare","contract","control","effort","extra","languages","need","number","older","others","own","partner","password","paying","personal","price","privacy","proof","rank","recording","replace","replies","reviews","robot","someone","start","support","tech","think","time","what","whyus","workswith","writing","wrong"];
export const STEP = 0.01782;
export const TABLE = `#	50	pr
*	10	TbVbXcZbdcecpz
*ask_it	10	FbHcJdTbVdXcYeZdabdcjckbobpZ
*ask_me	10	HdIhJcNcPbQcTdVbcdfdgcpZ
*how_many	10	KCPCXcjCpz
*length0	10	pz
*length1	10	Ebpz
*length2	10	Gbkbpv
*length3	10	AbGbKbSBXBibpz
*length4	10	OBWcjblBoBpz
*me	10	Ecpf
*must	10	EBFcGBJeNcRhickBpf
*past	10	lfps
*seller	10	FCNCpz
*them	10	CcOcUdabph
*what_if	10	XcYbbccbkBocpb
*worry	10	DbWfce
*you	10	FBPblenBpv
@after	10	AlVBbbpF
@after*ask_it	10	AsFcVFWBfBkCpC
@after*ask_me	10	AiIEVCjbnc
@after*ask_you	10	AIGbTfVdgejB
@after*how_many	10	ADTdVdbbpC
@after*length0	10	AjVEffpK
@after*length1	10	AhVCfCjepD
@after*length2	10	AFRbTbWbYdfbjBkbpb
@after*me	10	AGEBRbTbVdYCbBjBkbpg
@after*must	10	gciBpe
@after*past	10	AFDDPgQcVbbb
@after*seller	10	AKKbTegc
@after*them	10	AGNBTeUdpd
@after*what_if	10	AcbCjCke
@after*you	10	ADgciBkcpi
@already	10	Bd
@already*ask_it	10	BMGcHBIdJgNdPcTBYDeCkCmdob
@already*ask_me	10	BEHcQcWeXChcmbpd
@already*ask_you	10	BIGcHdPfXBeDkcmenCpe
@already*how_many	10	Pfec
@already*length0	10	BieemBpI
@already*length1	10	BgMcPBegmE
@already*length2	10	BkEcGcWBdBeD
@already*length3	10	BFCcDBGDObeBmdph
@already*length4	10	BCWddcpD
@already*me	10	BiECMdPckBmCpG
@already*not_keen	10	BEdbkgmgpB
@already*past	10	DbddeDhfpB
@already*them	10	CeNbdBeCpF
@already*what_if	10	ABBDFcGbMCQbpd
@already*worry	10	BBDbWeacpD
@already*you	10	BNPBZbeClBmBpp
@also	10	Kg
@also*ask_it	10	CcGbKhVdbceCnB
@also*ask_me	10	FbHDICKBQbYcfepb
@also*ask_you	10	KqfBkCndpE
@also*how_many	10	DbWckd
@also*length0	10	CfEeKDVefbpL
@also*length1	10	KdWcbbeBpB
@also*length3	10	KBMcQcmgpJ
@also*must	10	AbiipC
@also*past	10	KEZdebidmBnb
@also*what_if	10	JBKDUbVBWdhcnBpn
@also*worry	10	pe
@also*you	10	DeGBKCWbeBfcmBpe
@annoy	10	CppE
@annoy*ask_it	10	ClFBJBPbVBYCadcBdBodpE
@annoy*ask_me	10	IbJeYcbBpD
@annoy*ask_you	10	CFYbZBdelh
@annoy*how_many	10	CCICeBgepd
@annoy*length0	10	CmpG
@annoy*length1	10	CdEcabpG
@annoy*length2	10	CFcdpc
@annoy*length3	10	CEph
@annoy*me	10	CeMBUBdC
@annoy*must	10	IBJcicpD
@annoy*not_keen	10	CnJBWBocpC
@annoy*past	10	CMMdPccCldpe
@annoy*them	10	CwaBcEpE
@annoy*what_if	10	WcbBcddBgBnd
@annoy*worry	10	Cf
@burned	10	DhXbpD
@burned*ask_it	10	DJPhVCWcXCYiZc
@burned*ask_me	10	ABBBDCFbHdIePBXDcdjdpc
@burned*ask_you	10	AeDHXgYCpf
@burned*how_many	10	DCGdIfZcgcjbpG
@burned*length0	10	DlpM
@burned*length1	10	DhkbpF
@burned*length2	10	BbjdkBpe
@burned*length3	10	DJPeRBVcpc
@burned*length4	10	pf
@burned*me	10	AcBBDqIBPEeCpF
@burned*must	10	DEICXiicjCpi
@burned*not_keen	10	HfXfbccbiCpB
@burned*past	10	BCDqHbRcVBjBpN
@burned*seller	10	DCPCjCpl
@burned*what_if	10	HCQhXglepE
@burned*worry	10	DeXc
@burned*you	10	DGIdVdXCjEkBnbpg
@busy	10	El
@busy*ask_it	10	EIJeMcQcXBYcdBgChCjhlb
@busy*ask_me	10	AdEgHbIDQBTccCjfpD
@busy*ask_you	10	EJRcXbZBfgnBpd
@busy*how_many	10	VbfBhfpb
@busy*length0	10	EvpZ
@busy*length2	10	EIjepe
@busy*length3	10	ACEFKBbcpg
@busy*me	10	EtpS
@busy*must	10	ECRBTcadfdgdibjBpC
@busy*not_keen	10	EHMCfbps
@busy*past	10	EHJcPbYblCpe
@busy*them	10	CdEEib
@busy*what_if	10	CcEBHfMBQDXBbefBgdjBmbpH
@busy*you	10	EFQbVblBpb
@catch	10	FqpF
@catch*ask_it	10	FhVdccpC
@catch*ask_me	10	EbFBHeIDJCQBkjpc
@catch*ask_you	10	FdGEKBabdejclDpb
@catch*length0	10	ADFfVdpJ
@catch*length1	10	FkVBgbpH
@catch*length2	10	AdEbGbMCRbVBebkCpB
@catch*length4	10	FCpi
@catch*me	10	FGVcXckbpB
@catch*must	10	ABFqJBMcRCacpJ
@catch*not_keen	10	EcFbHBJdMdpf
@catch*past	10	GcObQbVCWbjbkbpI
@catch*seller	10	ACEbFDRcWb
@catch*them	10	EBFIGbMcOcUCdcoc
@catch*what_if	10	CbMbbBph
@catch*worry	10	FcViWbccpK
@catch*you	10	ABFFXdcdlBpd
@checkwith	10	IbRiccpF
@checkwith*ask_it	10	FCIgPcRHXCYbaBbbckfcmcoBpC
@checkwith*ask_me	10	IbPfRGTBWdjeldmBoCpc
@checkwith*ask_you	10	IgRHSbWcXbpg
@checkwith*how_many	10	IBRCbcggoC
@checkwith*length0	10	RipJ
@checkwith*length4	10	RCUbWegb
@checkwith*me	10	FdIbRfcEpF
@checkwith*must	10	EcIFJDRubBidkbpL
@checkwith*not_keen	10	CBHBIDMdOBRBWebddbfcmbodpB
@checkwith*past	10	IDKbMBPcRGbccegbleobpF
@checkwith*seller	10	IdQbRdcBecgepK
@checkwith*them	10	CCICaCbecDebibpe
@checkwith*what_if	10	CBHbIEQBREWcXBbDcgdeph
@checkwith*you	10	PERHcBllpd
@compare	10	GoXbpH
@compare*ask_it	10	GEICYgZBabbBdcjBkCmboepd
@compare*ask_me	10	AEGCHbICJbVCcckepe
@compare*ask_you	10	ABFiTBpe
@compare*how_many	10	CdGgXCke
@compare*length0	10	ABFCGvXBcdlBpN
@compare*length4	10	Wcpe
@compare*me	10	FCGHPcXCpC
@compare*must	10	BbGJPcRCWbXBobpe
@compare*past	10	ABDdGD
@compare*seller	10	GJpi
@compare*them	10	ACCCGcOcPeUDWBYcebpE
@compare*what_if	10	FcGIKbOePbXgYDbboEpC
@compare*you	10	DBKdPdWcXC
@control	10	IkpF
@control*ask_me	10	HCIyJdTDcBgBiCpH
@control*ask_you	10	IdQCccgdhcnbpH
@control*how_many	10	IhNcgchBpJ
@control*length0	10	IBXkgBoCpD
@control*length1	10	IhNBWbXD
@control*length2	10	XCpg
@control*length3	10	DeIH
@control*me	10	EBIhQCbbcBdbpG
@control*must	10	IJJfNCRbhCpe
@control*not_keen	10	CBHcIjJcMCQeXBaBobpC
@control*past	10	IIKdSCkclBpg
@control*them	10	DeIEKcNcOBUCaCcbhc
@control*what_if	10	HCNDOdQDRcXgbBcCgbpG
@control*worry	10	IfcdhboCpD
@decider	10	RhpC
@decider*ask_it	10	GcIcJcQbRKTBWdXBaCeDhCmcph
@decider*ask_me	10	RCad
@decider*ask_you	10	PgRHTfWbnb
@decider*how_many	10	KdPdRFcbne
@decider*length1	10	RdSBTbbBhB
@decider*me	10	RhTccBhDkb
@decider*must	10	JERzUBeCiCnCpO
@decider*not_keen	10	RCSbWfZdhgpB
@decider*past	10	REWBZcaclcpi
@decider*them	10	GdOCRiUeafeDhbpL
@decider*worry	10	REaepf
@decider*you	10	FdKbPCRHYclg
@effort	10	JihbpF
@effort*ask_it	10	CdJsNbVEXDYBabgbjDnB
@effort*ask_me	10	EcJiNCSBVCachejCkcmcpC
@effort*how_many	10	HfJBNbVbXcfcpF
@effort*length0	10	JBgdkgpG
@effort*length1	10	ECJqVChDkC
@effort*me	10	JCfcpf
@effort*must	10	EBHBICJqRBSCbbgFkB
@effort*not_keen	10	CbJdUBaegfhB
@effort*past	10	IcJFPcUcfcgClB
@effort*seller	10	JCgBhBpe
@effort*them	10	JHOCUcafgB
@effort*what_if	10	JfUBaCbBgbhcoB
@every	10	AfVC
@every*ask_it	10	HfTdVgaBpG
@every*ask_me	10	AjHhICQDVDXefCgCjipH
@every*length0	10	ArHbVKjDpJ
@every*length1	10	AFHbVcpd
@every*length2	10	AGDBVbpl
@every*must	10	AfJcNCQc
@every*not_keen	10	EcHcIeWcjcpI
@every*seller	10	ABQbph
@every*them	10	AFHBKbOCVdadbcpd
@every*what_if	10	AiHfICKdXdjBpL
@every*worry	10	pe
@family	10	RcZbdbpE
@family*ask_it	10	FbPbRBZBbdekjBlbpB
@family*ask_me	10	FdVgiCld
@family*ask_you	10	VcZhdceBmfpE
@family*how_many	10	EBGBZCedkepb
@family*length1	10	RBVCdBeepe
@family*length3	10	GCHbOeRiUbbbdCeFkcpF
@family*me	10	EDRCZBeepk
@family*must	10	EBJBRnSBVbiCpC
@family*not_keen	10	RDScVdcceipJ
@family*past	10	EbJbKbMbRGlBpD
@family*seller	10	Wbdfpc
@family*them	10	OcRcWBabdBecpH
@family*worry	10	DcRfWdcceBpG
@family*you	10	EfZceEkcpG
@found	10	lqpL
@found*ask_it	10	FBHBNdWdYcpd
@found*ask_me	10	HEJBNcShlDph
@found*ask_you	10	YGlvpN
@found*length0	10	FCGClopE
@found*length2	10	GBMdNBSbYflepE
@found*me	10	OCSCgblDpk
@found*must	10	JBSgiB
@found*not_keen	10	JebcpC
@found*past	10	GBKbdblkpE
@found*seller	10	FeWcpE
@found*them	10	FbMeOiYBlJpD
@found*what_if	10	HCNdUcYdlD
@found*you	10	NbYBjdlCpg
@languages	10	LzpO
@languages*ask_it	10	LrVBYCZBbCdDeBkCmDoCpk
@languages*ask_me	10	ICddpe
@languages*how_many	10	LEVcec
@languages*length0	10	LkPCpK
@languages*length1	10	LopL
@languages*length2	10	kcpd
@languages*length3	10	Od
@languages*not_keen	10	UgdB
@languages*them	10	LmODUBdCpD
@languages*what_if	10	LoXBbCoB
@languages*you	10	KfLBpB
@locked	10	HpPbpH
@locked*ask_it	10	HrTCYbpI
@locked*ask_me	10	HxIDJBPCQBSCXdYBgC
@locked*ask_you	10	HCKdTgYbpE
@locked*how_many	10	FcHFKBSfZbjcncpF
@locked*length0	10	HopQ
@locked*length2	10	CBHFYBgbiBjbpf
@locked*length3	10	HcNbdBpf
@locked*me	10	BBHFPCQcSbTbbbpc
@locked*must	10	HmIDJGScfBiCpf
@locked*not_keen	10	HlPBSCicpd
@locked*past	10	HGKBcCecpk
@locked*seller	10	HGpd
@locked*them	10	CCDbFdHJRdSCUCggpe
@locked*what_if	10	HgIBQFXdgboBpb
@locked*worry	10	HBQg
@locked*you	10	HHPfShlBpB
@making	10	Kj
@making*ask_it	10	ICJBWbXcYeeCgbkc
@making*ask_me	10	BBHbIiJbKEQcTCfekBpC
@making*ask_you	10	KuQBeCnF
@making*how_many	10	KiQCpH
@making*length0	10	eEnfpE
@making*length1	10	KGSBnBpj
@making*length2	10	GbKeebpH
@making*length3	10	BBIBKhiBob
@making*must	10	JcKDSepb
@making*not_keen	10	IjKDSiecpE
@making*past	10	KMebpm
@making*seller	10	QdfbpH
@making*them	10	DbKCODSBYBebpe
@making*what_if	10	IgKeQDRbfBgBmdpB
@making*you	10	KfPCeBlCmBpb
@money	10	ViXB
@money*ask_it	10	AcFBVvdCjCkCpE
@money*ask_me	10	AcFBJCNBQCTBVs
@money*ask_you	10	TcVDfbjbpG
@money*how_many	10	FBTbVmhbkCpJ
@money*length0	10	JCVspY
@money*length1	10	ADVipC
@money*length3	10	DbECFBHCVFpf
@money*length4	10	AdDBVCpg
@money*me	10	DcMBTCVfpd
@money*not_keen	10	ABEcFdHbMcRCYbabbe
@money*past	10	FdGcJbVDpI
@money*seller	10	TbVHgbnB
@money*them	10	ACBbCBFBRbTDVMpq
@money*what_if	10	AbFcHeIBTBVdXC
@money*worry	10	RfWBaBpb
@money*you	10	ACFdGcPCVFlBpc
@need	10	Me
@need*ask_it	10	LbMKWbXbYlaBdDfegcmdoCpD
@need*ask_me	10	MgTcafpC
@need*ask_you	10	GBKcMKQbSeZCacfbldpc
@need*how_many	10	MDXbacpg
@need*length0	10	MjpG
@need*length1	10	HBMlOBUCpB
@need*length2	10	EcGBMgdbpG
@need*me	10	EBMnaBpK
@need*must	10	JCMCRCiCpo
@need*not_keen	10	GCIcJbMcOcVbYBaibbpK
@need*seller	10	IBMFSbXcYBnbpg
@need*them	10	MLUdXBaBedncph
@need*what_if	10	HbJbKbMGVfXCacdcgCpd
@need*you	10	GbLbMJOBPCQbSETcXcgBpf
@number	10	KbNp
@number*ask_it	10	JCNiUbXEbbgdkCmCpe
@number*ask_me	10	AbHCJCKCMCNrQDTBXbbdgBlB
@number*ask_you	10	KjNKlgnEpC
@number*how_many	10	KCNfZcpB
@number*length0	10	NjpM
@number*length1	10	pe
@number*length2	10	EbMbNeOBkBpC
@number*length3	10	Obpe
@number*me	10	NBOBpg
@number*must	10	HDJDNh
@number*not_keen	10	NrOBWepI
@number*past	10	BcNIlb
@number*seller	10	KgNIXdnbpD
@number*them	10	NDOiScUDpF
@number*you	10	FBNLPBUbVbWdnbpb
@older	10	Oh
@older*ask_me	10	EBHbNiODPdQBbbcddcfBmBpC
@older*ask_you	10	EdKdOFZFldpi
@older*length0	10	OgpE
@older*length2	10	NcOcgBpC
@older*length3	10	OHpl
@older*not_keen	10	JcOEpi
@older*past	10	ODUbXdpj
@older*seller	10	ZDph
@older*them	10	CDOzWBpR
@older*what_if	10	EcIdQbXBYdZBbdofpD
@others	10	PnpG
@others*ask_it	10	FdGBQBYccBeekBpk
@others*ask_me	10	HCIBPxTBXCcC
@others*ask_you	10	GBPhXeZBgclbmB
@others*how_many	10	GbPHXglb
@others*length0	10	GcLbPkedpR
@others*length2	10	PGmBpc
@others*length3	10	EcPHRcWCYbabcBgdmBnb
@others*length4	10	PCpj
@others*me	10	BBPJUCpq
@others*must	10	QcRepc
@others*not_keen	10	CbFCPeaccehB
@others*past	10	DbPdpb
@others*seller	10	PCQBTcUBWBpo
@others*them	10	McOCPIRdSbVbebocpE
@others*what_if	10	ACFbPDQgXCYcgdogpG
@others*you	10	DbFCKBPlRbWcZBcbldmCncpS
@own	10	QepD
@own*ask_it	10	AdKeVBkDmepc
@own*ask_me	10	AeHCIBMCNBPcQkTCfdldndpC
@own*ask_you	10	IcKdNdWbeBfbnD
@own*how_many	10	AbIbNbQCScXbgBlgpI
@own*length0	10	QgpD
@own*length3	10	ABNbQFlCpe
@own*must	10	AdLbMdNBRcSCUCeegbmB
@own*not_keen	10	IgJcPbcChCiCjb
@own*past	10	BCMcQDYcbclgpD
@own*seller	10	FbNBQBSBWebcgcpE
@own*them	10	CBQFXcecpd
@own*what_if	10	LbQnYBcBgekcmeoCpI
@package	10	AmpK
@package*ask_it	10	AcJBLbVDZcecgckbmcpH
@package*ask_me	10	ABGeNeTeVCXfYfkBpD
@package*ask_you	10	AeFCIBKfQeVckEpE
@package*how_many	10	AcVfXeYdkBpD
@package*length0	10	AskBpO
@package*length1	10	AEFcJckcpb
@package*length2	10	AHNbVfYCpg
@package*length3	10	AfHcWdkCpB
@package*must	10	HbJcQdpD
@package*not_keen	10	NeYd
@package*past	10	ACBBECGcHbNcReSbeckhpF
@package*seller	10	ICZCpl
@package*them	10	ADOCYhkc
@package*what_if	10	GcHDIdKbQfSBVCob
@password	10	SpWbpE
@password*ask_it	10	JhQcTDYBZBadbbmFnBodpf
@password*ask_me	10	FcICJCNBQbSlTCVCWBfC
@password*ask_you	10	IBJBQBSuTBWCldpM
@password*length0	10	SeWBcbpS
@password*length1	10	FBQcSepB
@password*length3	10	PbQBSNWcicpk
@password*must	10	FBJCQbRDSeYclCmCpC
@password*not_keen	10	NBSiTcUDpD
@password*seller	10	QChcncpI
@password*them	10	BBCbIbOCSGWfpl
@password*what_if	10	HBJhWfoBpE
@password*you	10	GBSjTBlCpF
@paying	10	TspB
@paying*ask_it	10	AbBBJBTvYBmcpM
@paying*ask_me	10	AbIDTzVEiBjBpF
@paying*ask_you	10	AbFdTspU
@paying*how_many	10	KBQcTHpd
@paying*length0	10	ACTnkCpO
@paying*length1	10	FBTd
@paying*length2	10	TCpf
@paying*length3	10	FcTHpi
@paying*length4	10	TCpf
@paying*me	10	AcHbTKiBph
@paying*past	10	DfFBTEWb
@paying*seller	10	AeTCpC
@paying*them	10	ABOeTGUBVBpj
@paying*you	10	FbTdpE
@personal	10	UgpD
@personal*ask_it	10	LbNcSdUIZDdcgBkfod
@personal*ask_me	10	CbHbIcQbUCcBdeeBlBpf
@personal*ask_you	10	HbPCUKZccBgfljpb
@personal*length1	10	UhZceBpG
@personal*length2	10	GcUdXBcbpG
@personal*length3	10	TcUDYbZBpe
@personal*me	10	HBUmcBdB
@personal*must	10	HbIcJcUCaeob
@personal*past	10	BbDcMgOBUJYBZcaCeClBpb
@personal*seller	10	PcSbUFegpC
@personal*them	10	CBGBUkaBdBkbpD
@personal*what_if	10	QBZcaBbBcbgboDph
@personal*worry	10	FcTcUBee
@personal*you	10	CbNBSbUKlbpd
@privacy	10	WppI
@privacy*ask_it	10	FbVCWhZddCjBmb
@privacy*ask_me	10	HBICQmSBWEfdmbpd
@privacy*ask_you	10	FhIBKcSeWHZbccfdkenBpN
@privacy*how_many	10	Wepc
@privacy*length0	10	ZD
@privacy*length1	10	OBQDUbWk
@privacy*length3	10	FCNBQBWcpi
@privacy*length4	10	We
@privacy*me	10	MBWFfd
@privacy*must	10	JgNcRCSCWeibpF
@privacy*not_keen	10	CCFcWhaBib
@privacy*past	10	CBEcKcPbQCWEdcpC
@privacy*seller	10	QDShWEpC
@privacy*them	10	FBNBOCUDWtabcbkbpO
@privacy*what_if	10	CdSBWdbCdfgBmB
@privacy*worry	10	CCScWkdcpE
@privacy*you	10	GCJcSDWHZdabpk
@proof	10	XqpH
@proof*ask_it	10	FBNCPBXojBmCpf
@proof*ask_me	10	HcIBJBQCWcbBcbfCgbnbpi
@proof*ask_you	10	KEXiZDkcnDpi
@proof*length0	10	NcXvjCmBpP
@proof*length1	10	XchcmcpE
@proof*me	10	XIhcpf
@proof*must	10	JCNeRBXChencpD
@proof*not_keen	10	CcFCIcNbWjbblcpF
@proof*past	10	FbNCVcXDpg
@proof*seller	10	TdhfndpG
@proof*them	10	NBODScUcXNabbbkepc
@proof*what_if	10	DBHdNbOBQCXlgDoDpg
@proof*you	10	FhGcNFVcXLgBlBpg
@quit	10	CcHjIcgBpC
@quit*ask_me	10	CBHwIFJBQiTCXBpJ
@quit*ask_you	10	FdICQDTcXdgdnfpF
@quit*how_many	10	ChHcodpH
@quit*length0	10	CBHEIBpi
@quit*length2	10	EbHEQdbcgc
@quit*length3	10	HdQDmc
@quit*length4	10	HCpe
@quit*me	10	HeIFcc
@quit*not_keen	10	CdHgMBUbWfpE
@quit*past	10	EbHKIbQBXbkcmBpc
@quit*seller	10	HMICpo
@quit*them	10	AbCEHFICMcOdQBmcpc
@quit*what_if	10	CCIeQjXDbCgb
@quit*worry	10	CBWepb
@ranking	10	YopD
@ranking*ask_it	10	VDYmaCdBjC
@ranking*ask_me	10	MDXeYdjb
@ranking*length0	10	XCYhpH
@ranking*length1	10	YipD
@ranking*length2	10	CBMcYhcBhCjcpD
@ranking*me	10	MBYeZbpC
@ranking*must	10	JdYd
@ranking*not_keen	10	Mg
@ranking*seller	10	LBXbYKph
@ranking*them	10	KeMcOCXBYGcblB
@ranking*what_if	10	NdVdYEcdlcpd
@ranking*worry	10	Cf
@ranking*you	10	XbYMpi
@recording	10	ZnpC
@recording*ask_it	10	VCYCZzaBhBjBkBnBpG
@recording*ask_me	10	ZibbddgC
@recording*ask_you	10	FBKeXcZtkBpV
@recording*how_many	10	VEXcZLgdpk
@recording*length0	10	ZfpG
@recording*length1	10	TbZi
@recording*length2	10	ZCpg
@recording*length3	10	KCUCVcYbZGaBgcnbpf
@recording*length4	10	UfZCpB
@recording*me	10	YBZFdbhbiBpb
@recording*must	10	WgpE
@recording*not_keen	10	OfZBaBdchdpB
@recording*past	10	ECQdSbVeZggCpD
@recording*seller	10	ZcpI
@recording*them	10	UeZHpb
@recording*what_if	10	QCUCZBdfhbpe
@recording*worry	10	ddpC
@replace	10	ai
@replace*ask_it	10	YEZcandBoC
@replace*ask_me	10	acbhcdiCobpC
@replace*ask_you	10	NbZBaCjbpd
@replace*how_many	10	aCbccBfelc
@replace*length0	10	ZgaEcgpH
@replace*length2	10	KcSBZBcBpd
@replace*length3	10	RcZBadmc
@replace*me	10	UcajdBiBmcpM
@replace*must	10	EfUbaCpC
@replace*not_keen	10	amobpH
@replace*past	10	CbEdMcUCYbaMmCnBpf
@replace*seller	10	SeaIncpe
@replace*them	10	GBRCUdampG
@replace*what_if	10	AdGCOdUhXDaNccoipJ
@replace*worry	10	OcReUcpF
@replies	10	bhpB
@replies*ask_it	10	CcNdXCYDadbhpB
@replies*ask_me	10	ABCBJcTCUcblcdgCpC
@replies*ask_you	10	XBZcbFph
@replies*length0	10	bfgC
@replies*length1	10	UBbhgB
@replies*me	10	BdbHgBpe
@replies*must	10	JBNcReUBahbCcedBibobpG
@replies*not_keen	10	AcBBIBJcOdUCaBdppN
@replies*past	10	NeYbbBoBpe
@replies*seller	10	bFgBpe
@replies*what_if	10	HcXEbfdBeBogpB
@replies*worry	10	ebpe
@replies*you	10	FbNBZbbHlCpp
@reviews	10	cq
@reviews*ask_it	10	CBScYBbBcklcmB
@reviews*ask_me	10	HDIEPeVccrpC
@reviews*ask_you	10	IcKBPBWbXbYbcFicnCph
@reviews*length1	10	BCPcWBcciBpF
@reviews*length3	10	CbDbEBFbcIdCiBobpi
@reviews*not_keen	10	CDPccrdBiBpH
@reviews*past	10	DfHbcblcpM
@reviews*seller	10	cHicpg
@reviews*what_if	10	AcCcQeXCcldbgCibpN
@reviews*worry	10	cgpC
@reviews*you	10	AcCBPeScXBcKdcpB
@robot	10	djpD
@robot*ask_it	10	HCIbPbYCZdaCbcdujBmCpH
@robot*ask_me	10	CbFcIpJBUBVBbCccdIfBpe
@robot*ask_you	10	GBHBKBTbZdaddHkbnd
@robot*how_many	10	LebBdBkBpi
@robot*length0	10	IBZeaEdgpF
@robot*length1	10	HcLbVcdCgbhBpN
@robot*length4	10	MeaCdDpf
@robot*me	10	GcHdUfdbpJ
@robot*must	10	JBLbQcRBbe
@robot*not_keen	10	CCICUBaebCdwpG
@robot*past	10	DcEeGCMBabbcdEkBnfpL
@robot*seller	10	RBdFhdph
@robot*them	10	ICacdbocpf
@robot*what_if	10	ABDbGBdEgCpr
@robot*worry	10	CcObUfpD
@robot*you	10	FCScWcdGkBlCpi
@someone*ask_it	10	LfSbVCaijbmDpF
@someone*ask_me	10	HBJhQcRBUCcBdceEfCgeibjBlfpe
@someone*ask_you	10	KkPeVbWceHfbgcjdkbpG
@someone*how_many	10	AcDBGiJBPfWdacpJ
@someone*length0	10	BDaBegph
@someone*length1	10	BBejpF
@someone*length3	10	DbeHgBhB
@someone*length4	10	BceDlCpe
@someone*me	10	RbUBVBenibpG
@someone*must	10	AbEcJgPbQCRgeFfcgbhB
@someone*not_keen	10	CfDbICUBWdeBgfmd
@someone*past	10	DdEDRBhBpe
@someone*seller	10	GBKbQfUBef
@someone*them	10	LbWdaCdbecpF
@someone*what_if	10	ABCBDcKbXCadeEkdof
@someone*worry	10	DfFcachcpH
@someone*you	10	CbPcQeRdVbeGldpL
@start	10	fkpE
@start*ask_it	10	AbHcJjPcTcVEYBfJjhpE
@start*ask_me	10	ECHeIDJdQBTcVDfpgCjB
@start*ask_you	10	EfGbIbJBKDTCfcgcjBnEpc
@start*how_many	10	EDFgKiTdfHlbpG
@start*length0	10	EgTBfmpV
@start*length1	10	fdjbpC
@start*length3	10	UBfDhBicph
@start*me	10	EbfFhcibpj
@start*must	10	JeSfdbfI
@start*not_keen	10	EDOfQcRCScfBif
@start*past	10	GfObebfFgbkb
@start*seller	10	EBgcjBldpC
@start*them	10	CDEBOBWdfEncpn
@start*what_if	10	ACEBHcIBXBfggdjd
@start*you	10	ECjcnbpE
@support	10	gnpB
@support*ask_it	10	SbVBYfbgdBmdpK
@support*ask_me	10	EbHCICMCNCQCgqid
@support*ask_you	10	KfPcXCYBiblepE
@support*how_many	10	Ncgf
@support*length0	10	MCgmpK
@support*length3	10	DbHdbbgImCpg
@support*me	10	JbRcUCgImbpd
@support*must	10	JDNbabgehdpD
@support*not_keen	10	JeMdNdgC
@support*seller	10	KdgBpJ
@support*them	10	CbEbNCOBacecgFpe
@support*what_if	10	ABIBMBQBYBbdguoIpB
@support*you	10	PBTbgClCmBpj
@tech	10	UBhrpH
@tech*ask_it	10	HBJdLbYCZBcbdCechhjCmDpd
@tech*ask_me	10	IBJeTBhdiCpg
@tech*ask_you	10	IBJgKgSbabfBhHlB
@tech*how_many	10	GbJbhFpj
@tech*length0	10	DbhunCpV
@tech*length1	10	EBOcPbaCfbgChdpE
@tech*length2	10	ECJcObaCpf
@tech*me	10	DBMChfibkcpE
@tech*must	10	JbhJimpb
@tech*not_keen	10	EccchjlbpH
@tech*past	10	GcOChCocpf
@tech*seller	10	JCgchHpm
@tech*them	10	FbJCOdRbaebbhO
@tech*worry	10	OchfpC
@tech*you	10	DbGBJDKcQbRbdcgbhLmcpe
@think	10	irpJ
@think*ask_me	10	AdHDIETCbcik
@think*ask_you	10	KbTeVbYdcbfciGncpE
@think*how_many	10	cciCpg
@think*length0	10	EfidpO
@think*length1	10	MCRbcCijnB
@think*length4	10	VbiGpd
@think*me	10	EBUBaBignbpH
@think*must	10	AbJDRGcdinpF
@think*not_keen	10	RbSbWBcgdbjbpF
@think*past	10	DCIcOcVbcfiLlD
@think*seller	10	ECMdVcidnbpR
@think*them	10	CcWBaciPpm
@think*what_if	10	afbecBdcfbiEnBoc
@think*you	10	IcUeiGlCnBpc
@tight	10	CdVfWbcdpI
@tight*ask_it	10	CBVCchpf
@tight*ask_me	10	AcHe
@tight*ask_you	10	ABTdVBWe
@tight*length1	10	ABHcVi
@tight*length2	10	ACMbTcWbcehbpG
@tight*length3	10	AfCdVD
@tight*me	10	AdTBVicDibpG
@tight*not_keen	10	McVfabpF
@tight*past	10	ABCbDCMhVDlcpB
@tight*what_if	10	Ce
@tight*you	10	MCVBWblcpg
@time	10	fcji
@time*ask_it	10	GbHDVCYBaBdCjtoBpI
@time*ask_me	10	AeEfIEPBcBjc
@time*ask_you	10	JbKcPCWbfejDpB
@time*how_many	10	CdVDjDpp
@time*length0	10	ACHBVbjhpI
@time*length1	10	jh
@time*length4	10	ECVdicjfpC
@time*me	10	JdgbjDpB
@time*must	10	AcEBHbJdSCTcfEiDjKpi
@time*not_keen	10	CCJfjcpc
@time*seller	10	VbjGpd
@time*them	10	CbfBjKpe
@time*what_if	10	HcQbjEpB
@time*you	10	DBPcfBjKpi
@tools*ask_it	10	BEJDTBVCXCYcaCdBeCkgmzpf
@tools*ask_me	10	ACBBHBJbNCQfTeXbYccBfCmbpe
@tools*ask_you	10	BDKgPBYBjBkBpj
@tools*how_many	10	BCKcSBjekB
@tools*length1	10	BdmC
@tools*length4	10	BCDBKemDpi
@tools*me	10	BgDchcmhpJ
@tools*must	10	BCJcLcRBSgfciBmDpb
@tools*not_keen	10	BEQbScaccdeepC
@tools*past	10	DegdhcmCpH
@tools*seller	10	KBSfWcpc
@tools*them	10	BgCCWCpC
@tools*what_if	10	BDHBObXDabccgBkBmdod
@tools*you	10	BDlC
@what	10	kmpE
@what*ask_it	10	AbJEPcWBXBZCadjBkemBnf
@what*ask_me	10	ICJCQcRCScTBZcdffBgbob
@what*ask_you	10	fBhcph
@what*length0	10	ADJBkvpJ
@what*length1	10	VdZbpF
@what*length3	10	AcEbHcOBPbVcZBkGmbob
@what*length4	10	kDpi
@what*me	10	DbJdObSBVekFnB
@what*must	10	IcJiQBScackIpD
@what*not_keen	10	Qdcckdlc
@what*past	10	EDFBbcpi
@what*them	10	CCGcbBkBph
@what*what_if	10	FcJCScXBZBbBfckHocpe
@what*worry	10	DBpe
@what*you	10	JcSbWeZgkG
@works	10	mqpG
@works*ask_it	10	BDDBScYCdCkBmx
@works*ask_me	10	HbICNcPfQBSBcbmEpf
@works*ask_you	10	GbPeSdWDmC
@works*length0	10	mepB
@works*length1	10	GBNBOCRdTcXCabbBmfpc
@works*length2	10	GBPbRDUBmeph
@works*length3	10	DdGdOePCmdpL
@works*me	10	BCDbme
@works*must	10	HbRfUDechciemGpE
@works*seller	10	RbmH
@works*them	10	BcCCDbGBNbObPCRGUfWbacifmIpJ
@works*what_if	10	GbOcQdbcmEpB
@writing	10	nhpC
@writing*ask_it	10	HCOBTBWcXfdCmdnipE
@writing*ask_me	10	ACIbJdNBTBfcgcicmcnDpF
@writing*ask_you	10	KEnp
@writing*how_many	10	HbNdWbnjpL
@writing*length0	10	nrpQ
@writing*length1	10	ni
@writing*length2	10	Nbpe
@writing*length3	10	EbmcnG
@writing*me	10	MCnipC
@writing*must	10	SBgcnEph
@writing*seller	10	RbiBnE
@writing*them	10	BbCCIbLBQbRcUCWfbccBdbnSph
@writing*what_if	10	AcIBJbLfOBXBbBnFpe
@writing*worry	10	UbWfcBnEpc
@writing*you	10	KBfblCnNpn
@wrong	10	onpB
@wrong*ask_it	10	ChJBNBYDZedDgchCjCmCokpF
@wrong*ask_me	10	HcIFbbgbhcoFpm
@wrong*ask_you	10	KbleoBpB
@wrong*how_many	10	CDVfgBoc
@wrong*length1	10	gBkcod
@wrong*length2	10	obpg
@wrong*length3	10	EcVedBgcoDpE
@wrong*me	10	BcCBDbHbVChCpe
@wrong*must	10	Hf
@wrong*not_keen	10	CcICLbok
@wrong*past	10	CBDhWBbbgBlCpC
@wrong*seller	10	IcdBgcoEpe
@wrong*them	10	ODbCdfgcpI
@wrong*what_if	10	ABCBIDVBXFbCgDhboypH
@wrong*you	10	DBGdHBWbZblBmboI
a bad	67	ECcloCpB
a big	61	FcJCUBhdic
a bigger	75	GnMCidpF
a bill	75	AfVCnBpc
a bit	46	CdLBUCdgfBidjBpC
a boat	77	ie
a book	66	BBgdob
a bot	77	ZCaddlpG
a box	77	gdkdpc
a bus	75	GbQe
a business	77	PllcpJ
a butcher	68	FbGCMbPbXedcldpI
a card	68	TGicnfpf
a carton	75	ef
a chanc	70	EcGboe
a chat	65	BgRceB
a client	70	EfOBZcpE
a company	72	BCGgelpK
a competitor	77	GCPCWdclpG
a computer	66	JbOcUfaeddedhEoepF
a contract	73	HcYCpe
a copy	70	IbQdndpE
a coupl	58	BbDdpg
a crack	75	DdKcWdpG
a customer	57	CBEbcCdCkbogpe
a cut	73	VDYdpj
a day	58	jCpi
a deposit	70	TfcB
a differenc	73	GBMCXfjhpG
a different	75	GCNlOdWBmc
a disaster	75	pf
a discount	73	FBIBVbXBceecofpD
a dog	68	EfPcVdkBpD
a fair	72	GdOc
a fami	77	RbUcahpD
a fella	66	DCFcGCefldpB
a few	55	ADjBpe
a fortnight	66	EBTDiepf
a free	65	AGFJGeccpl
a friday	77	pg
a full	69	ECMDaBph
a funeral	75	IeUbccpE
a girl	73	DdaBekpF
a goos	75	obpd
a great	70	DcEspQ
a half	75	GBpg
a heap	77	DjGCKcNCWcmBpD
a hors	73	pg
a hous	75	OeaBpc
a human	73	UcaddBgcodpB
a hundr	65	VCpf
a job	61	JeUBZBeBmcof
a lady	59	CcEfdbeC
a line	77	CCRcpg
a link	72	OecBnjpI
a list	70	ienBpe
a lock	77	DcHdTc
a long	77	JCbdfBjgpC
a lot	53	GCLDdBibnBpn
a loyalty	77	CBKdTFpf
a machin	72	UddjpD
a market	73	BCEBespL
a messag	63	CBHDIebDcEdcebnipg
a mile	77	di
a minut	70	EGicpj
a mobil	73	NEOiXdcCpc
a monday	73	HdkeldpF
a month	55	ABHEKbTCXbjcpc
a new	57	NoQBVcYBhbpC
a nice	75	MBZDpi
a night	77	VBid
a nightmar	77	DGhdpf
a no	73	EcMeSfifpO
a normal	73	kcoh
a number	66	BbCcNCUdVegi
a one	66	VfeblbndpC
a page	77	BcDeKBeBnfpD
a paper	67	HBhfmbpg
a park	72	KclBpe
a patient	77	EdgdodpE
a person	66	agbfdbpJ
a phon	68	NbObVCgBhdkdmBpe
a photo	60	JBKGhbnCocpj
a physio	72	BBcehc
a piec	77	FCHBph
a plac	73	CdPBVbXd
a plumber	73	EBeEhj
a pric	67	AhJBKbVInBocpb
a problem	66	MiUbbdgDmbpG
a program	73	afhekcpG
a proper	64	GhPBUhVBbbpL
a queu	77	EDfdji
a quiet	73	MiVCXCkBpe
a quot	66	EcKCMBbfngoB
a reason	77	GeUBli
a record	75	WCZCafdipE
a reminder	70	CgObbb
a rep	77	cegcoB
a review	68	BbCeFcOccH
a saturday	66	EebbgfjB
a scam	75	FdOeVBWBdbpG
a screen	75	KfRcUbZDadhcnBpC
a screenshot	73	gdnHpg
a sec	70	pd
a second	65	DbNbVBXBgBiBmcpm
a servic	75	BBkgpb
a shocker	77	DEVdci
a shop	73	JeQDXdYfkbpF
a sign	72	BfDCHC
a singl	75	DfXcedpH
a small	65	MbOBVbXGac
a spar	77	EcJepD
a subscription	77	HBQbTdVBkipC
a sunday	70	CcGbbcgFpc
a system	68	BnUeeGhcmBpK
a tatto	72	DCPglcpH
a text	54	BdJbLCOdUbbDdCnBpe
a thing	69	BfJCMdVcdc
a think	72	ihpC
a third	75	WCmcpd
a very	77	LiMBpc
a vet	72	DBRBVBWdYdgdpd
a virtual	77	LDWBadeikdpD
a voic	77	ZecdddpI
a wait	72	EDMbYBfnpE
a web	77	BDDEQcempG
a websit	68	BCDdKGOcQBVBeCkhlcnb
a wed	75	EiUgpJ
a week	52	ECVbecjGpf
a whil	72	DBPfidjipH
a whiteboard	75	BipC
a whol	62	DBEBGbNcpm
a written	77	OdnlpI
a yes	77	RcigpE
able	60	IgSefbgbpG
able to	60	IcSdYcgcpF
abn	75	FiTbpB
about	33	VBZbabccdBicpg
about #	75	ZBhDmlpC
about a	59	KcUecBpg
about an	75	JFeBpi
about four	73	KBpf
about it	57	IbfbijlBpJ
about our	75	KcMgcclepE
about peopl	75	ABGBOqaCccoBpB
about ten	69	KbhBpe
about the	54	ABCBaCcDhbiBpn
about their	67	CBWcpf
about this	72	CdDbGcRcWBXecckBpE
about thre	75	DDVBph
about to	75	EcJBachepD
about two	73	DbEdpI
about us	73	KelopM
about your	73	GukClBpI
abov	67	EbRdWeYkcbhBpF
absolut	77	DcoepD
absolute	77	EfpB
accept	80	IdTlpH
access	62	JBQDSzVBpI
access to	69	Sdpd
accident	77	ChoDpc
account	55	FbQdTeVcpB
across	61	IBPCRBaCddeekbmbnbpf
across the	72	YceBkCpi
actual do	77	WcXfkh
actual get	70	ABFBPeQcWiklnDpE
actual read	77	BBSBWCbdpg
actual see	77	SfXfYDkepD
ad	66	FdGdKDSCldpb
add	62	BCFcJcKdMdSBeCkBmcpc
added	80	Bepb
address	59	KbNfOBWFldncodpf
admin	64	JEQgSBWCYbak
ads	64	DbKipB
advanc	80	Te
advertis	64	KGMeNeegkdpK
affect	80	CBYdafeCpd
afford	70	ECFfRBVppG
after	36	AiCckBpH
after a	64	ADCbHcXccfgc
after all	73	BcRcUBeghBpC
after hour	63	bFpc
after i	75	PBUcaCpl
after it	70	ABJCRBWBeggdhdpC
after six	75	OgPbYbeBpE
after that	61	AnVJjB
after the	52	AqEbFcfBicpE
after they	77	BcCipE
after we	77	DhQdWEbdedpG
after you	77	QBScZdjdpE
afternoon	65	VBddfdgdkCpf
again	52	DdEbNbSbVBZBkDpb
against	72	GcHBUeciicpC
age	63	BcOeXcgBjhpC
age to	77	BCgCjppI
agency	67	BCDbGfQdelkfpN
agent	77	YgldpF
ago	66	DLWcpn
agre	62	IfRiUBWbZboepE
agre to	69	IdWdZcpI
agreement	72	HkQBnbpI
ahead	70	ECGbpi
ai	63	WcZmaEcBdbkcpG
air	73	EdFBpj
alex	70	FeWBfcpe
alignment	80	VBpf
all come	77	WBpi
all day	64	CfabbbfBlbpH
all good	70	pe
all i	73	BfEBMdUdgbhcpC
all in	66	hCmcpm
all my	65	JcMeNcRBSfcBgdhBpF
all of	66	GdUbeblBph
all or	77	JcKdde
all our	70	DcJlKbTfVDpD
all over	73	BcEChBpk
all right	68	QDidph
all that	54	BcSBUBWeeinbpL
all the	52	CbMbNBOCQBceejlcpD
all this	63	FbGcQdVeZgabjdpU
all thos	77	QjRedcpH
all up	72	ABVeWdecjdpE
all week	73	DcECjCpf
allow	66	HcPBWecepB
allow to	69	PBWfcgpG
alon	66	ChEgIeOdQBiBpM
along	69	JcMgZehelcndpO
alongsid	80	ag
already	43	BoEBMcelhcpV
already book	77	CcXBojpF
already doe	72	aCeekCpe
already got	64	BoIdMBcBeJmdpC
already have	70	BGMDeimgpC
already use	75	BmGBMBeGmC
alright	56	MeTdVeZCfejBpd
also	72	KbRfUCic
alter	80	ImOepG
alteration	77	LCOfXfYepE
alway	51	DBEBNbbBibpn
alway done	77	MDPCUj
alway have	75	NgOCiepH
am done	75	EeMcNbofpH
am flat	72	EgJcncpD
am happy	69	MbPeUdiC
am honest	77	CdFcYdcepD
am i	52	HhQcfDhbjBlbpG
am no	77	ECXChjiCncpF
am not	46	EFPcYcibpc
am only	73	ReVdgBpC
am out	77	VcdnoBpE
am pretty	77	EcWdmfpG
am run	75	EhVdhB
am still	75	EBigkfpF
am under	73	bggBkdpJ
am worri	75	CbIeVBdhpG
amaz	77	FCpf
american	80	dj
amount	77	TjjCpB
an agency	77	BDGCeqmBpH
an answer	70	BDehigkC
an app	66	BiNcUcZCadeCkgmEpD
an auto	77	BjDdbBeCpC
an email	59	BBNBhbnxpR
an emergency	75	XCbdoe
an exampl	77	XfdcpB
an invoic	77	TfnCpD
an old	77	JehBmcoepC
and after	65	DDKcWcXdpc
and all	72	JbKbPfSDWhgChcpB
and book	77	AdOemgpF
and can	73	QgWCdBeBpm
and do	62	IcJCSBcChdpo
and everyon	72	CfDdpb
and get	68	CbDBPdRbcbdfhCienBoCpB
and go	77	TjZFjgpE
and got	66	DiVBXdYeabeCpG
and have	72	OcUeWegfibnBpE
and he	66	BCGbLbObRBecpD
and how	64	TdVcXDjh
and i	41	UBpk
and if	59	AbCBDBGcHhQCXpcbgJodpE
and ill	75	EBTdnipF
and leav	72	CdcDgdpe
and my	69	UceDpl
and never	73	CdJeKdgejBpC
and nobody	69	DbZBgblfpC
and not	69	FBHbYdddle
and noth	75	DhIdXCpB
and now	66	Ybpj
and peopl	70	CCDgNBWBhdpe
and run	69	JBPBjf
and say	70	HeQbXggC
and see	67	EfPdUBif
and send	69	BlTBhcpG
and she	62	McNcUdbBpG
and someon	75	bdeBlCpf
and someth	77	VEph
and stick	75	KCNBnBpf
and still	72	DCOFQcYfpm
and tell	73	Jdocpd
and they	52	CCFbUCWbbCceec
and we	53	DeEBHbRdYceB
and what	57	VifB
and when	64	QcWcjbkfocpG
and you	56	FglCpf
angl	80	FkadpC
angry	77	CgDeYBbciBoepE
annoy	72	OBWCcepf
another	51	BBEjGfIBJePiQdRBSBWcZCpN
another day	77	EoJBQBfDjC
another one	77	BFGBMCXehipC
answer	46	KcRBacbbcBdceeibocpI
answer it	72	eCoBpj
any	43	EcICPiWcXdpI
any differenc	77	GEHBXiYgjDoB
any different	77	CdDeGd
any good	72	GcKeLbPDTfXI
any more	77	Yh
any of	60	MdPbWeZbhdkcncpL
any other	77	PeXepH
any time	65	CCEEHgPCQBpk
anybody	80	aGpi
anymor	68	AcFCOBQiUBaccDpe
anyon	49	MBPbScWcXfaeoBpd
anyon else	72	FdKBPDXCebldph
anyon who	77	NBpl
anyth	38	HfIbJBRcXbjbnbpD
anyth else	75	EdKDLcWdpd
anyth for	67	FbHBVcpf
anyth i	69	FdHCTBXckbngpc
anyth in	69	IBXgcCjgldnC
anyth like	69	DCHCKdedpm
anyth new	75	EcIbOcRchepI
anyth on	72	IbNfSBhd
anyth that	70	FbOBRcXcZBpf
anyth without	73	InpJ
anyth you	72	Gdpf
anyway	66	eepd
anywher	62	NCPcVCWcagkClcnDpj
apart	73	GeUbhdpC
app	52	BdKbZeeChbpD
apparent	75	pi
appointment	61	OdjEmgpe
apprentic	61	hGph
approv	66	HBIhPBcBpc
are all	68	KcMdOEXdhdmgpE
are already	73	BBMBadedhBod
are busy	77	CbEMMp
are doing	72	MlNBZcaBpC
are done	75	PBQdZgpe
are fine	73	MhpC
are from	75	GBIfLdOfUBWCpD
are full	77	MnpF
are going	69	EeFdMdOBVbWCacpH
are good	73	FBMepd
are here	73	KcPBacfdlcpF
are most	73	OeUCiCpF
are my	75	CDPdQbSCWe
are new	77	LglfpD
are not	46	CBFdGbMBOgUBZchblBocpQ
are older	73	OhpG
are only	77	MeXdpC
are open	69	cBobpg
are out	73	Ncpi
are pretty	73	CdLDMCUeWBXfccpC
are ready	77	CcUe
are right	72	EbIbKBpd
are run	75	Mfbbhc
are shut	73	bcoBpe
are still	75	NBOBpk
are talk	77	OdacbddBlcpD
are tell	77	AcFBPeXd
are they	66	LbNCOCQeVcXCbBjBmcpd
are we	52	ABMCQBXcYedBfDjd
are with	73	mh
are you	41	FdGbKDNbZokcpF
are your	66	QbScTeVC
area	75	KdLcOepE
arm	70	CcUbVcpd
around	49	BBFBGfJePBVBhb
around here	65	EcFcGCJDPLUcYcZBjblBpp
arrangement	80	AfTkVDccpI
arriv	77	BhpC
arvo	62	GbOBdbgbjfpf
as	45	EbIcMdNcSdYBbbpK
as a	65	FcMBSCcbiBncpr
as i	77	pj
as it	64	CbEkJcMjNeSBebhCpW
as long	73	Ig
as me	77	IdSebepF
as the	75	NBpg
as well	59	BbKDUcVc
as you	69	AbIcPcQhpI
ask	42	QbRBcfgCibldpd
ask about	75	OBRCojpe
ask if	73	RBWDadcCpj
ask me	64	EhRGcBikpD
ask the	75	RcYccjoBpE
ask them	72	BeCcOCbC
ask what	73	OhRBWccdlbpF
asked	69	FBpp
asleep	70	ECpj
assistant	77	LCaCeokepF
at all	56	OdYeZB
at anyth	77	EeRebdeBnfpG
at christma	77	EEgdpf
at five	65	bfeBgbpe
at home	75	LeOBpb
at me	72	CcMCVCpm
at midnight	73	WCbegcoDpc
at my	70	JdSCWfhCielc
at night	61	CHYbbDefpb
at once	65	BeMBobpc
at one	77	EfaB
at our	75	KbLfOcRdpH
at seven	73	EBJchcpf
at six	73	pf
at thre	64	DdEhIcRBeD
at your	70	SgWdZdbB
attach	80	FchgnBpB
audio	73	ZCpe
august	70	ECpo
aussi	77	dipb
australia	80	LDSfWgpE
auto	64	ACBjDbGdHdThbDpK
auto rep	70	DeGhTCbDjepE
automat	64	BeDcMBQbUiWbacdfpJ
automatic	63	IbMdYBbCdhnBoC
automatic rep	77	IBQdbEddkcpC
automatical	70	BeIeSCTecepF
averag	73	OhVDjEpe
away	52	FebDfcicpF
away and	77	QeYdhBifpD
awesom	77	pe
awful	80	cgpC
awn	80	if
babysit	80	JeVDgh
back	36	CBEcHBIbMbOBVbXcbhfBiblBpf
back and	72	Dbbg
back from	77	NbWebB
back if	75	AeHDIiXCbcdCgcoB
back in	67	EDLebCjbpd
back of	69	VCXekf
back that	77	Xh
back to	53	AbEfIbVBZebDgcidjBkbpN
back when	72	BcCcECMcRgbbedpN
back with	73	bbph
backfir	80	CmFCccpE
backup	77	aeggpC
bad	53	Dfckoc
bad one	70	ICcn
bad review	72	ACDDKCcjldoCpd
bake	77	JdicpE
bali	80	Rf
ballpark	80	VmkBpF
band	75	GeehpF
bank	64	FcSBdemCpc
bar	73	JBOdPe
bare	64	EeJeMdOehFjB
basic	75	kBpg
basical	67	DcNcackIpd
bathroom	80	FBKdpd
bay	75	EBKbpi
be able	62	CcSfYcgBhbpC
be any	77	CdLcWcYfpJ
be done	73	KcPDXBjtpD
be good	72	Jcpf
be great	77	ECngpd
be honest	60	FDMgVddBeBjcnbpF
be one	75	HcNBaCbfddpD
be out	77	ai
be quick	73	jEpd
be ready	77	dBjmpB
be stuck	75	JdQdgcpC
be true	77	FhXddBpJ
be up	75	Hefc
beach	77	ph
beat	72	GcOcUdYc
beautiful	73	ph
becaus	46	aebBcCdclipD
becaus i	61	McOBVcZbfbhflFmbpE
becaus it	75	lBpl
becaus of	70	CcDeabcGliobpG
becaus that	72	FcSbdhlBpC
becaus the	70	DDVcZBdcpe
becaus they	69	UiVBdClB
becaus we	73	PfdchblcpG
becaus you	75	Qepb
bedlam	80	EhpC
been com	77	MeOccdpF
been doing	77	PEXcaBjDlBpj
beep	77	OdUCZe
befor	38	DHIdJBPcVbfbjdpD
befor and	62	DcKbPCUbWbXcYdpF
befor christma	77	YefbjCpE
befor i	58	DIICNBXcZcfBiejc
befor it	64	NbPBSBbdjf
befor me	77	DGPeYcpd
befor the	62	DbKbjF
befor they	66	BhDEOCPcUBbBph
befor we	73	DGReVcZcjbkdpC
befor you	62	IdNBPDQeVdfenbpL
beg	80	CdcfpD
begin	73	ADfzjEpH
behind	63	EDGbIcQcUcXcbclepC
behind you	77	Qd
being	54	ClFcPbWBZjabcCeblBpQ
being record	75	CCQBZo
believ	68	Xipb
believ it	75	RcXgiBpC
bell	73	BeFdMePdndpL
belong	73	NBQpScecpI
belong to	73	QpSbecnBpH
besid	80	KeWe
best	58	AcFCgcpk
better	53	BCGEJBYbneocpg
between	57	JcMcefpE
big	49	DBJbUcZbaCpj
big day	77	EBfBjCpe
big job	77	GCaBpf
bigger	66	AgGiicpD
biggest	77	Pepc
bill	55	AfHBTpVJkBnCpe
bin	66	HBmcpi
bird	80	bf
biscuit	70	pi
bit	42	FeJCTbUbdbicpC
bit i	77	CCigpc
bit more	75	KdLBpg
bit much	75	CjVDcedB
bit of	59	FBXbdBebicpi
bite	77	Ffpf
bitten	80	DfpD
black	77	QdiBnipF
blam	77	WjoGpe
block	66	CCIdKcPb
blok	48	KbOcVBaccbedhcpI
blok in	77	GbakpD
blok who	63	CcDDKBOBUcceeelB
blue	69	obpf
board	62	KdPcReWdXcYCcdpG
boat	72	icpg
bolt	77	KBNDkgmh
book	36	BCWbYCcBeBobpq
book a	68	DcUflemBpI
book and	66	BdCcQcVceBibpB
book are	69	MgXdYbpD
book book	77	BBhBmBpk
book everyon	77	BDDeadmB
book for	72	BCOfoc
book in	68	CcUchdmbpF
book is	75	BDgeph
book on	70	OiUBaB
book onlin	73	BCOcRBeDmeph
book or	69	XBYFabeBhBkgpj
book out	72	EFYbfcjCmbpb
book page	70	LfQcpC
book system	72	mEpc
book thing	75	SFVBdehcmbpd
bookkeeper	75	FeTincpI
boot	77	pg
born	80	Ff
bot	69	DbZCacdmpG
both	60	EcRepf
bother	70	CKMfOcUdlenDpd
bother with	77	CDOgld
bought a	75	KchdifpF
bounc	80	ACTk
box	67	BcKBLCgckjmdpb
boxe	72	YCkepf
boy	70	IBbdedhfmcpD
brain	68	MBReWcXBhgndpC
brand	80	PkYfpF
break	61	QcSbXCbBkeoEpf
break it	77	WchCkhpC
breath	77	ECie
brenda	80	ph
brid	69	WdYcddgbocpB
brilliant	73	UcaCpg
bring	55	CCRcXfYecckb
bring a	77	pf
bring in	75	RBXHYicBpe
bring it	77	CBRhcfpD
bring the	75	XBYepb
brochur	73	KBnspR
brok	75	MkQcVBWdgCpF
broken	69	bcgDpf
brother	67	RfWBZelbpG
brought	75	lcpe
buck	67	GeodpH
bucket	80	pf
budget	75	GgVqpN
bug	77	CEZEgepg
bugger	77	ABLcVdbefBpD
build	62	KiMcjd
builder	69	MiPdTBpc
built	66	BkDcGDUdXBeekbmbpI
bulk	80	pe
bum	80	HBUbXdYepE
bunch	77	ABhjkf
buri	77	Ydpb
burnt	69	Dh
bus	73	GdQgpC
busier	80	FBMfYgpC
busiest	66	DcEcgbph
business	47	CdHBNbPgQdTcUcYbpH
business card	77	KbNgnBpF
business name	77	PBlepC
business that	77	CcMdPelcpG
business you	77	IBNcPCWe
busy	60	PciBpf
but do	77	KBXfbBkfneoBpE
but i	62	FcRbVbWBaBhcidkdpI
but not	75	MdXcYceBhepD
but only	77	pe
but she	75	IBKcaCeChfpd
but we	72	DBEbMBpj
but what	67	AcFCGeKbLCVfkfpG
butcher	63	GCLbMePdXckblbpH
butter	77	Ve
button	72	BhfBhb
buy	64	GhJbMcNcUclbpB
buzz	73	CoPdSBWBicpF
by	42	RbVBeBjf
by a	64	FcQlaBeHpe
by accident	77	CgoEpe
by hand	77	JCOBmfpf
by the	59	EBebph
by then	77	KBfdjipF
cafe	63	CbJcPDQeablcpB
cake	68	BbDdEBUccCmdpd
calendar	59	IdMbYBdCmhpc
calendar on	75	OBpi
call	41	NdRbUcVBbCgdph
call about	77	CeUcaD
call centr	77	LBWdde
call from	77	UeYb
call it	72	CDHcSBYbZBmcph
call text	75	GCXgpb
calm	77	EefdpD
came	56	DDcblcpj
came in	66	cbkdlhpJ
came with	77	BdeehBmdpF
camera	75	BeKcZcpF
camp	77	ECpj
can	24	EbHbIcKbLbNcQBdEeCngpP
can a	77	NcWicBdBhepG
can bare	75	JcNbOfpb
can be	77	dCpk
can chang	77	pe
can check	75	IgPhdC
can do	60	JbLBUdadnC
can fix	77	Kipc
can get	66	GmHBYCfejBnBpe
can give	77	JgSCTegf
can go	77	LCpg
can have	70	HePcSCXedBpb
can i	43	ECHhIiJBSbTccBdchBidjCnBpD
can it	50	IgKBLeaBdehBmknCocpJ
can just	70	GcHeUbdEgBod
can leav	73	BdQBpe
can look	72	VIWdkcnj
can my	72	LbNcQbSgaCcefdnBpG
can not	44	EfHBICJbMbOeRiVdYBdCiCnDobpI
can put	77	Ae
can read	73	LCPdScZCdBnj
can rep	75	bCdgnBpe
can show	70	PCdbnbph
can someon	77	KeQddCeCgf
can still	75	pg
can stop	75	HnpJ
can take	77	AcQbdBkenepB
can that	75	DCKeNhYccenCpF
can the	68	BBICKcLfTjbddBjbmcpO
can we	57	ElIgJCMCNBPCQCTcbBcjfdjEnBpM
can you	37	ICKqNBQcXdYedcfckclBnepY
cancel	61	HtICTBbCoC
cancell	80	DiHfSBWBpD
cancellation	73	BecCpf
captur	80	ZspF
car	55	QBUbaBbbgCmbpm
caravan park	64	PdYbpH
card	51	KbTLkbpk
card detail	75	ADSETgWcnDpd
care	72	BbOeUdeemBpH
careful	70	FdRcWe
cark	75	QEXBgmoBpb
cark it	75	QEXBgkpc
carol	80	pg
carry	70	AeNfddgbpD
carry on	73	AgNCcCdbgfpB
carton	75	GcefpB
case	77	ph
cash	66	OcTcVHmBpd
casual	73	af
cat	66	aCdcpp
catch	58	AbFepD
catch the	77	FERdaBpd
caught	75	EilepF
caus	63	FeLCNdPbVbebmb
caus i	77	ECHbNcVe
cent	80	GBRBVg
centr	61	LeMBQbYdebmBpC
certain	75	CEIeUecedepG
chain	70	GFPdUfmCpd
chalkboard	80	ph
chanc	66	GbKhOcYeibpI
chang	46	MbNeXdpc
chang anyth	73	IcNcRbXdpK
chang it	72	DCICNCpo
chang my	73	DeHdJCNbgdpG
chang the	66	IGJcNCSeTcXCdcpe
chang thing	77	Ie
chao	73	Eg
charg for	64	ABTBVg
charg me	77	AhTepF
chas	59	AcBcCeFBJbMiTCYCoB
chas them	77	CcbCmdpd
chat to	75	PdRfaCdeiDpF
chatbot	80	DedbkipH
cheap	75	AdGdVCYedcpB
cheaper	68	GzKBVbeCpE
check	50	IeOdTBgdiClcpb
check it	66	IJJdOcncpf
check the	72	gfmdpc
cheer	77	pf
cheery	80	CCbDcBdeojpb
chemist	75	LEYedd
chequ	75	OeRdpM
chew	77	EBVBheihpD
childcar	63	BcMdPepF
childcar centr	72	PhQbcCldpD
chip	80	pe
chocker	75	EbMdffpF
chook	80	pg
choos	70	GdIdUblf
christma	52	EFpp
chuck	70	CdGdHcIBTfndpC
church	77	VBefpd
city	68	BCGeXbef
class	67	ABBBKcMceBpm
clean	66	HBVBlCpr
cleaner	66	Vehepg
clear	80	GBddkkpE
click	66	GcKBOdYehgnF
client	48	EcKbPbQcWfXbmBpK
client in	77	EhJdZbpJ
client would	77	CcIeUcYB
clinic	65	AgNcYDgclc
clos	53	EBbcpi
clos for	75	FBIebfjC
club	66	CcRd
co	80	RlpF
coast	70	PBRcpl
code	68	BbKbSCWbpe
coff	55	KBfBpo
coff machin	75	HcaCdCiipE
cold	70	Dcdelfpe
colin	73	UBpl
collect	77	FeNBTeWfpG
colour	64	BcIcKBibph
com	51	AbElPCUbacdbeCfblBpH
com back	73	EDUhZCfijB
com in	67	EmMbObbceDgbpP
com up	75	EElBpj
come back	57	EpRcXBbBfJpG
come from	63	MeNfOETcWBmbpf
come in	54	JCbbpp
come on	75	EfFepE
come out	65	ECGcJCThccdcfCgehcjBpD
come through	62	JbTcbDgbpi
come to	63	NeSbVcYdacbdpL
come you	77	FdlnpK
comfortabl	72	Zccepb
comment	77	KbcnpI
commit	73	HjJBRciejGpE
committ	75	RbTcnlpM
community	73	RbUCpc
company	52	DjFbGcMBQbTbegpP
company and	77	Dedd
compar	68	GjNBie
competition	80	PFYcph
competitor	75	DcPeWdchpG
complain	69	CMDdWdcbgdlcoepE
complain about	77	CGcdlc
complaint	73	CBMebeccgBoB
complicat	77	bfdChc
computer	52	RbUcaddeiBpC
con	75	iepB
confirm	80	Bbofpd
confirmation	77	BoKCmBpC
confus	69	ObhGleoc
connect	69	SckCmj
connect to	73	BDSdkCmkpC
connection	80	UelhpF
constant	77	ICgfpb
consult	72	RCVCecpk
contact	66	BcNfQcWigclcmCpH
contract	59	HqMcjCpK
contract with	77	HKpm
control	67	ItJBTBUBYBedpE
convinc	75	FdGeXeifpI
cook	75	FDcdnCpc
cool	69	Hgfcpb
cop	73	cdoc
cope	73	LcODYBbdge
copy	65	XBkBmdne
copy of	70	QfWDnc
corner	70	Uekcpd
corporat	77	ZBaedfpc
cost	53	AgJbVkkDpF
cost me	66	DbJBVcgckBpE
cost more	75	GeVehBpC
cost you	75	ACVHpk
couch	77	efpC
could	40	ABGcKdWcabeBfdjelCncogpL
could do	77	Ke
could i	68	IdPdTfVcacfBngpF
could it	64	CeKBWBYdZCddfBjeojpK
could not	58	CecbhbjBoBpc
could this	77	EEYeabffjcpH
could we	72	ACKdTcfgjC
could you	52	EgKqWBncoDpS
council	68	Tclbpf
count	63	JbhBpn
counter	58	BfTCVcaflcmDpF
country	77	LfWeXg
coupl	54	Ocpe
coupl of	56	DBVCpl
courier	80	iCpg
cours	70	pg
cousin	67	GceqpH
cover	59	Mbeehbmb
coz	72	CcZddigBhgjdoCpC
crack	69	DcNcWcfepE
cranky	72	CdWBcc
credit	73	FcOdTccBpE
credit card	77	FcTbVfpG
crew	77	hlpF
cricket	80	YCmBnCpi
cried	80	pe
crook	72	EeghpD
cross	72	ICXbpk
crowd	63	DbGcLbMbOkiBpJ
cuppa	73	OcRBignbpB
current	70	KCNhPcagmkpI
customer	38	LcObPbWfXCcckbpN
customer are	65	LdOpUEWCXbYdpL
customer ask	77	WhbhcBpE
customer can	73	BfOBQdYedbgcoC
customer detail	77	QbSCpe
customer do	77	OjWBpD
customer list	67	FdHBSDfckBmbpf
customer see	75	IeNhXBbckB
customer would	75	Ncdekc
cut	58	JCMcVEaehbph
cut the	77	MBed
dachshund	77	pi
dad	64	GCKcRhWcpF
damag	77	AbVkpD
dane	70	EBpi
darl	77	Hd
dashboard	77	JBhikemfpH
data	66	ObQcUBWpZBaBeCpD
databas	80	ICQCSfWjpE
date	65	DBTcWcXDjdoepc
daughter	58	BCOcejpc
day	36	AcEdGBfDjLpn
day and	69	JBQchcpg
day befor	66	DDEBUDbCedicjCpk
day is	72	AcEBTe
day one	73	AdDcQdpI
day or	73	Aejc
day so	75	BBMfpb
day to	72	PfRjgdiHkbpH
dead	64	AfHCQbYdpe
deal	60	FdGbQcUjZbjckcpO
deal with	63	FCOdUiZbgdpG
dear	68	VfdegdpE
death	77	CeHcpD
debit	77	GBTqnDpH
december	77	IBph
decid	59	IcRwUBiEncpG
decid on	77	AfReiFncpB
decision	73	DcECRnidpQ
deck	77	KeVCbepC
deep	80	EeJBVh
degr	80	hCpg
deliver	75	DgFEKCXjpG
delivery	66	EldceB
demo	80	kgpe
dental	80	aemd
dentist	64	CcMCPbRcch
department	77	RCUCeopG
depend	77	pe
deposit	59	BdWbmCpd
design	69	KmpF
desperat	77	CDch
detail	53	NdQcSfTdZBcCndpK
did	39	DeYBZblnpF
did a	77	lipH
did i	73	DflfpC
did my	75	DETCeBhdlf
did not	58	DeYdcckcpK
did our	75	DBKbeolCpC
did someon	77	KCeBlipC
did you	48	DCKCPBZBlfpv
die	77	pg
died	73	aBdepg
differenc	62	GcHBMeXnjdmBpH
differenc for	77	GDMfXf
different	55	AfGCIeNdXBkgmbpK
different from	75	GeLbUdpD
dig	77	JcVffgldpH
digit	77	NodBpD
dinner	77	CBpg
dinosaur	77	OdhiiDpC
direct	66	GkTeUeedginBpM
director	80	JBRf
disappear	73	DFFdHBQnXBpb
disaster	73	De
discount	70	FCIbVbcdecofpE
divert	77	Bfpb
do	19	JdRBeBkelCpC
do a	56	JCKbidpd
do all	69	FcGdUBacbbehpG
do anyth	64	AcGcHBIbXhickBpE
do for	73	AdMcNBVCXCYgke
do i	38	AcECFbIeJdQbTdXbYbbcgciCjCpU
do is	72	LCpi
do it	53	FdGdIBKDScTbaCfdlBpe
do most	75	AeDBOepC
do my	75	AdScVEWCfdheibpF
do not	31	JCKBOeibpk
do our	67	BcDiKfQBSBeEkbpE
do peopl	64	CCOBUBXfcBpe
do someth	75	KeYchc
do that	58	FfGdJBMCUdVCYdhBmBpb
do the	46	BCKbQdbdfBpF
do them	77	CCUCadeBph
do they	62	ABQcXeYBZCacbfcDdCmBpk
do thing	75	McUuhcpS
do this	64	BcEkGeJBKBSbYccbeBgBlB
do we	59	JDKCMlQcTBYeaBfdjBpF
do when	75	Udhdkb
do with	72	KDWeZBkCpl
do you	31	KdQBTdgckC
doabl	80	KdLfVdcBpB
docket	77	VCkgmdnepF
dodgy	68	DcWeckgepS
doe	29	BcNbPBRCXcacefkdmepR
doe a	69	aCbcddebjEpf
doe all	61	BbNBScVdabeckDmCpc
doe anyth	73	FdHBNcQeVBXchdjcpL
doe he	77	pf
doe it	41	AbCbVBaBcbdcedkCmeobpE
doe my	69	AcNcQcSCacbdeBfcmbpG
doe not	50	CbNBRbXfZbbCeCgEkDpl
doe our	64	BDKCQcRbSBacewkBpG
doe someon	77	AcJBaoeCgdpK
doe that	57	BdGBJCKBNdPBYBZBbbegkb
doe the	47	BcNdRCTfWdXBbcefjbpO
doe this	64	ACHBJcTBXCYiafkhmBpF
doe your	65	BCCcKbLCQDWcbceCmkpD
dog	49	JcUbocpk
dog and	77	UdodpC
dog wash	75	NCPdVeXd
doing	46	JcZcafjckcldpC
doing it	66	EBUjehpE
doing what	75	Jeahgcpb
dollar	61	AeUBVepb
domain	73	KbNeQhpJ
done	48	AbPjUcjfpI
done for	75	BcNcPjoepH
done that	73	DiVdXBoB
done this	69	PrXBjbpH
door and	73	fCpk
dot	75	HcZgadpG
doubl	63	BBDcgcmipd
doubl book	73	DcoC
down	43	DbZfgbpC
down and	75	UcYfib
down for	69	ScVdkcodpF
down in	75	MBQdph
down the	61	AdFbObZBebnCpH
down what	72	ZckCne
down with	75	JdQeUchepJ
download	77	BbJCQfgChfpc
draft	73	Ig
drag	80	cgjfpD
drama	73	EDHeedjBpe
draw	75	iekfnB
drawer	72	DbOBpg
driv	55	CdPcWDdbhBph
driv me	77	EBKCdj
driv school	75	AdBiCBPfpJ
driver	77	Kdpc
driveway	80	pf
drop	56	NcPBebgcph
drop in	75	OeeegDld
drop the	77	Hcpe
drown	80	CdECJmbC
drum	80	eBpg
dry	70	MBpk
dud	80	DBKdXepB
due	69	EjHcPBTfoBpG
dumb	80	hjkcnEoC
dur	72	JebhgcpC
dy	73	EdggncoBpC
e	75	KCpk
each week	77	JdKfeBjC
ear	64	EBHfQBVCbbhBpk
earliest	80	ABYBfqjgpN
easier	75	Ydpi
easter	64	EIHbYBjepo
easy	62	FEHcJdhdpf
eat	65	Ecpl
edit	77	IkbCdBpc
educator	80	Ueac
eftpo machin	77	BdOgaBcBdBhcpE
eight	61	pm
eighteen	80	pf
eighty	63	pg
either	73	ih
elbow	80	Ee
elder	80	OgpC
eleven	68	CBEgpf
else	50	KfPEQcbBecgBpC
else is	77	PERBWcZeie
em	65	CeMcOmUgpS
email	44	BdJBNcne
email and	77	ignGpc
email me	65	NBnh
email or	77	NeSBbdkenGpC
email so	70	ECWdne
email to	75	KhnFpe
embarrass	72	DfcGdcogpD
emergency	63	EdNBXCocpf
emoji	80	di
empty	75	Yepd
end	45	AfSeTcbdkclcpO
end of	57	ABEbHBJcTCYBZebbgbjc
end up	58	TBWlYcbbkBlbmcnBodpF
ended	73	DbFdHfVD
ended up	77	Ff
english	58	VbkbpE
enjoy	80	UipF
enough	58	BLECGBHdJcMpeDhc
enquiry	67	JeKCYBbCecmgobpe
enrolment	77	EFKcYdpg
especial	70	ndpg
essay	80	bgnCpb
estat	66	lcnBpi
even	50	JbMCOdXfYe
even know	75	OdXBgdhipI
even look	77	EcJepD
ever	54	SGWdoepn
ever get	77	of
every	43	CdDCVchcpe
every day	68	JGSBgBhbjcpd
every five	75	EBbdhfpH
every month	75	BBTfegpE
every one	77	Uepb
every second	72	CcGeeCmdpB
every time	67	ZfddgfpB
everybody	73	EbcdmDpi
everyon	49	BBDeMemBnBoC
everyon want	69	EeLCpg
everyth	49	ALQdVdWdeBkBmcpf
everyth in	75	QdVemc
exact	59	AbIbSbVCklpG
exam	80	ph
exampl	66	PjeBpE
exclamation	80	FBcddipD
excus me	77	Fcpg
exist	73	IcYcmh
exit	80	HnpD
expect	69	JhUfjdndpF
expect to	75	JbSBUgXbacpB
expensiv	77	ABVrpJ
experienc	75	DncCedpO
explain	72	HcVBkbnh
extra	61	AFCcHBJbKeNBXiYceBgd
eye on	73	JdYdbcpD
facebook	55	DCIcKDebkblcpd
facebook page	72	BBQeedpD
fair	61	MBObpl
fair enough	70	BCMDpm
fake	70	DgHbPBYdcfddpJ
fall	66	ABHDQjXeggpC
fall over	75	QBgj
fami	56	YecbhBpc
fancy	70	AcLBMdOeYdddmbpC
far	68	ECYdlCpj
farm	73	GgOgRbpC
fast	75	gejkpG
father	80	NfpB
fax	80	Nepc
feb	73	EdfCph
february	68	AjEJMCTDjdph
fee	60	AdTCVipE
feed	75	EdJdWBZhgBpE
feedback	75	BecidckCpI
feel	54	ChUgdcicpL
feel a	67	CbUfdciC
feel like	67	CrUbpK
feet	70	EjpE
fell	75	DbECpf
fella	56	Geachb
fella who	75	hdph
felt	77	MfoCpc
fenc	75	Oeij
few	52	ObRdpg
few day	75	RliEjbpE
fewer	80	af
fidd	77	JiXEhd
fiddl	72	IbJCfcgehhpD
fiddl with	75	IfJFfdgdpC
fifteen	70	Ahab
fifty	59	MBRdicpi
fight	80	BCmepc
figur	67	TkVfhcickdpL
file	70	KBSeWfZepC
fill	59	HBJdRcYdfClcpf
fill in	77	JeRbaBpd
fill up	77	jdph
film	77	KgpE
final	70	IgRBVCZBpf
final say	77	IfpC
find	52	OBlBpl
find out	70	QBWdbcdcjcncpE
find the	75	EcYe
fine	54	CcFbMhOBUBpd
fine print	73	FgHD
finish	58	AkQdUcfBjb
fire	68	UbaEfdmcnepd
firm	80	Gh
first	42	IeRdYcfdid
first and	77	IBidjBkcpd
first month	77	AGjBpi
first of	75	pf
first one	66	AdPDTemc
first thing	75	fDjepi
fish	69	BBcdpm
fit	67	EcIcKBNdacdcjemb
five	46	kcpj
five and	68	OfjCpB
five minut	64	JBbbhcpE
five star	77	QcXepG
fix it	73	IBMfVBgc
fix that	73	MCXdgDhcmBocpc
fixe	73	fBgghB
fixed	70	NBYccdpf
flash	77	KcViZFpC
flat chat	75	BBEcJbMdeBhdpD
flat out	61	EbYeadfbiBnbpI
flick	65	fcjBnkpG
flick me	70	pe
flip	73	AeDBNcOepF
float	70	RdWfpB
float around	75	Wg
flog	73	FeNCOBQdkd
floor	66	JcWcdCph
florist	66	PhUBVhYbdclcpD
flow	80	AemepC
flower	73	MhdCeCpf
flyer	66	EBNe
folk	70	ChUcdcpE
follow	61	BdCgZcbc
follow up	70	BbCjbepE
follow ups	77	UcYBeepc
follower	80	VCph
foot	77	XDYf
footpath	80	Kfpb
footy	64	MdbciBlcpe
for age	77	BkeBjb
for all	70	FcOeQCScWCcCeopK
for anyth	77	HdKCRcVCWf
for book	77	BDdemEph
for free	73	FtGHKDVElBpC
for half	73	GlOBeC
for me	52	JeZBhbkendpE
for my	69	IdJbRGachBpk
for new	77	KeNCYc
for noth	69	DCFjGjXBpD
for now	70	EBMcVBbBfBmbpe
for one	73	FCGiRcdcpC
for our	75	BdKeSdmcpC
for peopl	73	LdObaBkcpe
for review	66	BeCdchlBpL
for six	73	Df
for someon	73	JdOdPdXCachdlBpG
for someth	75	DbEeRcbepF
for star	77	BccipG
for them	72	LbOfUBXBge
for thirty	75	GeOdedpI
for thre	69	DDHebcgcpb
for two	68	HdVcgcpH
for us	55	DBEcJbKcMcNcOBRBYCaCeiiclDnBpJ
for year	75	BcadcdeBldpC
for you	57	FhIBPeVBkBoB
forever	77	IdWfZbpD
forget	60	AbDBJdaBgehglcnbpC
forgiv	80	DhFepD
form	61	BdDBJfddfFlcoBpf
fortieth	80	ECKfpd
fortnight	62	ABRBTjjdpf
fortun	77	DfVC
forty	53	pr
forty five	72	EEpf
forward	72	KCRbbenfpG
found	67	GcYdldpe
four	50	AcHBpp
four and	75	OCci
fourteen	69	ABpl
fourth	80	DfPBYe
fram	69	KdOBWCpk
franchis head	75	GhNcRETBeepC
free	46	AfGBVmpE
free and	77	AcFDVDjBpg
free bit	70	ABPdjdpd
free or	73	VepB
free part	77	AjkCpB
free pilot	75	AHFHVdpk
free trial	73	AFFDQcYdkcnb
freez	77	Kfpd
fresh	80	IBNdSCpe
friday	53	Tbgbpl
fridg magnet	75	KcNfpG
friend	70	FdHBUepf
from a	60	CbNbOcPicdkBobpH
from googl	77	NBYBdBnDpo
from here	73	JCfupF
from me	62	EBFfJdUiicpE
from the	52	AbBcDbGBMBUbeBkclc
from two	73	OCYbpd
from when	77	SBph
from you	77	Gepf
from your	77	pf
front	51	YbafeBpc
front and	73	YBpg
front desk	66	BdEBRcaFeehbncpF
front of	70	ainBpb
full	54	EdMCScVcYbpe
full of	72	DfMCph
full stop	77	SgWC
funeral	70	IdUcpD
funny	62	PcScdBiBkDpk
funny about	73	CeRcSiZbpL
further	80	ICVebhpC
fuss	73	FCJCMgUdVCjCpb
gadget	73	DbZcacddgdhfpK
game	70	DeOePeVbXejBlBnCpE
gap	70	Mh
garag	80	AcNepB
gardener	80	OfUC
gas	77	pj
gate	73	GBHBRdUcpi
gave	64	DheCli
gday	70	Ucpg
gee	80	XBpf
general	77	FCOcpe
generation	77	DcOe
get	27	CeVBYdpI
get a	49	CCXBYBbeeBhBpj
get an	77	GeKfTFpe
get any	77	ICMdVdYb
get back	61	EbICRDgdibobpc
get confus	73	NbObhCkCodpf
get heap	75	CdGCLccfpB
get her	77	RipC
get hit	75	QflB
get hold	72	MdNdUcWbecpF
get home	75	OBecnCph
get in	75	IBRCYBcdpn
get into	63	KBPcShbBpI
get it	57	GbfcgCkbpF
get lost	77	BcKcbCgdhdpL
get many	77	KBpe
get me	62	ABCBFbUcWcYioB
get more	68	CcMBXeYecBpD
get much	73	JFlCpl
get my	62	DbSBWbXcdbfbhcidlipP
get on	77	CeOeYCmdpC
get one	73	pi
get our	73	JcKfSgWBYBcdhBoc
get out	61	CCEbHeVBWDkc
get peopl	75	OBccpf
get start	73	JgTcVgcdjDpH
get stuck	77	KCZdgk
get that	66	fBjbnepi
get the	53	CdGBPbSBachepc
get thos	77	Fhdf
get through	75	CCibpj
get to	58	CBEbHcIbNdQeZcebkBpE
get us	67	HCYyfcjBpH
get you	73	ICYelBph
gift	77	Kepc
girl	56	DcJcabbbeikbpK
girl on	77	RCagechcpD
giv	63	FkNhPcSecbodpQ
give	45	FbGbRbScWBfdodpK
give it	70	QdebfgiC
give me	58	AcEcGcQbRbSDXdYckbncoBpR
give us	69	BfCcGeVhcdeBoBpG
give you	59	QCSDoBpc
given	75	IBignCpg
glovebox	80	Of
gmail	77	BBNj
go at	75	ABVgcd
go away	77	bgiejepD
go back	72	AcIdQCgdhembpH
go down	73	ClQdgcpE
go for	69	OCXcjBpk
go if	75	KdQdTdZdgdpM
go on	64	DBTcVdfdmb
go out	66	AcBBIGLdVBpm
go over	77	CCUCicng
go straight	75	TebdpB
go through	68	HcNeRbfc
go to	64	AbNBRBTbVcYbaDbpgdpF
go up	68	AfIdXdYBbCcbkB
go with	61	DdFBGcNfPBTdWCmQpb
god	66	QckCpo
goe	46	AbIcggpe
goe down	75	NegfpE
goe on	77	kd
goe out	69	ABpd
goe straight	77	BcZBcCpg
goe up	77	IeRBpb
goe wrong	77	gepC
going	36	JCVcWcZeacjdpH
going anywher	77	WdahpG
going off	77	CdFfUCbdhBpC
going on	72	CCEgFdUbVD
going out	77	BfLdWcfdjC
going to	40	IdJcNdScVbXcYdZBcfdcfCicpS
gone	58	AbEcHBPddBpk
good	42	pl
good at	77	ee
good for	77	EBpf
good one	70	BBXCccnBpi
good that	75	pd
good time	72	EbpE
good with	67	KbedhjpC
googl	42	GbSdYgccmBpB
googl and	75	DgcepH
googl got	77	pf
googl list	66	JBKdNePbQdSbVcYDeCpC
googl login	77	SGpm
googl password	77	SefepD
googl stuff	75	AcBCVdehkcpE
goos	66	ocpl
gorgeou	80	OCpe
got	28	BcDdEbXdlBndpN
got a	40	DCEhVBWBefnc
got an	64	BlEcFeMBPbRcTDmdpL
got any	68	DBPmncpM
got anyth	72	GdKdXcnmpO
got customer	75	EfOdZhpH
got four	70	EeVccfpG
got it	62	MeebndpB
got me	75	Fclf
got more	77	Ye
got my	67	McNBeflcmBnBpb
got no	75	EbMdNdYCkfobpK
got noth	75	DgVcXCpC
got on	73	PbXi
got one	65	BDDbGCNbZdmDpg
got our	77	BBNBlBmbpe
got some	77	WdXcnbpE
got someon	69	BEEceooBpH
got that	70	BjPcWcXBdceDpH
got the	55	BeDbOBSBWBeCpg
got their	75	NCOBWepi
got thre	68	AdEBJdMBbe
got time	70	EJJbhejBnepd
got to	58	FeHChCiepi
got us	77	AfDipF
grab	64	pq
grand	72	DhVhpJ
grandkid	72	IBKbpg
grandson	80	eehfpD
great	57	EmaBpE
greek	77	LiOFpD
green	75	LCpj
grew	80	hBpg
grey	77	OlpF
groom	69	Udph
groomer	72	DBPdagmdpC
group	73	Gecbebpb
grow	72	CBEdLBMfOeYelC
gst	70	ACBBTpkFpB
guarant	68	PBWcXlhbpN
guess	66	KbbCmcoepj
guinea	72	Ff
guinea pig	72	Fd
gutter	77	pf
guy	58	BBCcDgQcefpJ
gym	64	PfUepE
ha	59	pp
hack	75	CfKfdBpG
had	37	DflB
had a	45	DDEcMceDlCpd
had it	75	Pl
had the	60	DEGBNCpr
had this	72	Nfad
had to	66	DCNbVBaChcpi
haha	68	EBQcZfad
hair	66	EbOchdpg
haircut	68	EeTeUcVcXdcepI
hairdresser	77	PdYdpc
half	46	GdObpf
half my	64	BBDBNcOChepg
half of	64	CBGcNCOjUBnb
half past	72	pf
halfway	67	ABDbIfaBbeiEkepB
halfway through	72	bBgbpg
ham	80	EDph
hand	51	ABOBSgUidBfbpc
hand are	75	JdUBefhd
hand it	75	QgSbWfbcgBhEpD
hand on	73	GeUhXcpF
hand over	72	QDShUC
handl	55	GBMbWcbfegmbpI
handl it	73	JbMBbfegpD
handl that	77	LbWdbgeCpD
handl the	75	UCbBei
handset	80	KCNgmcpD
handy	80	Kcpf
hang	54	VBZfcBhb
hang on	57	VdZbhBpc
hang up	73	bBcBdcpf
happen after	75	AgfekEpH
happen if	62	ADCbHbTbWeXebDcbogpI
happen then	77	AcHcbfgC
happen to	62	HdKcNdQbWbadbcfBpG
happen when	67	ADbCfCgdodpi
happen with	75	DdHBLdQCmbpe
happy	55	ECMbccnBpl
hard	66	FdHgJBMcUbWBcdeBhepE
hard to	77	MdcChipD
hardwar	75	NeYbpg
has	47	BdDBEdMbPdQbWCXfmbpL
has a	70	BdGhKbNBPdXCpC
has anyon	77	DCPfXcYdpC
has been	75	ECMBPCacpf
has it	75	PkXipH
has not	72	AcBhEiFeMdXBiBpJ
has to	66	BBFdIBMBReVcXBpF
hassl	73	CfaBpC
hat	80	EdFcpE
hate	56	IgQCdhmBob
hate it	70	CcHBImQDdDpD
hav a	69	UfZc
have	22	EfJeKBPcVCicpG
have a	47	AbBcECJBngpC
have already	64	DBIcMDcceDhBmcpf
have alway	73	MfUeecpC
have any	73	HBPpXepP
have been	56	DgGbKcMBXcgbpF
have done	69	BcPCnbph
have got	35	AbDDEhJCVdWcpc
have had	56	AcDcEBGbMEQBicpF
have heard	75	DbGBPdWdkBod
have i	75	BBTeWefdlbpb
have it	63	ECHdJBKCLbMbVbfciBjjpF
have just	73	CccdeepB
have lost	77	CdOekdpF
have miss	77	pn
have never	66	BBPcdcph
have not	56	DGEDGcIbJbOeZbbcpb
have only	70	OcVbceicmcpK
have peopl	77	AePdWgZBpF
have someth	75	BhHeUdadnCpE
have still	68	Ddpb
have that	77	AcZBdmpC
have the	64	EdSbXcjcobpE
have their	73	OhUBWecBpB
have time	77	EnpP
have to	42	GbHeICJjNdQCXCfBgcpE
have you	44	AbKBPejCncpp
haywir	80	gd
he	44	DCGcRfUDaBecpo
he doe	75	RCbBehpe
he had	77	RBpg
he is	56	OEpe
he just	75	FBQFph
he want	77	RCVBeBph
he was	77	WBpf
he will	77	ReedpD
he would	72	GiReeCpD
head around	77	JcifpD
head in	70	CdXBeBhf
head offic	66	BBGdRDTeaC
headach	80	DCJfhDmcpc
health	70	EdWCcemcpD
heap	61	CdDcGfJbcbpI
heap of	66	CCGhJdKbOefBpG
hear	50	OFUcZGddph
hear about	66	CdRcZDbcpE
hear back	75	OCZDbCpn
hear from	75	OCPepb
hear it	73	OBPcRBUbZedCpC
heard	64	DcPeWdlcocpH
heart	73	FhNeXe
heatwav	80	pn
held	75	DfQgeCpC
hello	73	Ucpf
help	52	KeTbXiYggFpH
help me	75	ECKbXepd
help with	70	KiXCgCjdkcmBnB
her	49	BBZbaqkc
here	39	OcPCRcfbkble
here and	75	DgMBUdpc
here are	77	KdMdOeUCpF
here is	64	LeOBVCZcgf
here it	77	Rdpc
here sinc	77	EfOdpE
here to	75	FBpl
hes	75	PdYcechepK
hey	67	KbZepD
hi	68	ECph
high	80	BBhbpf
highway	75	pf
him	58	UCiepm
himself	80	kCpf
hire	75	Mdae
hired	80	GgekpE
his	56	CbOBaBeehBpq
his phon	77	CeYbaBeehCpF
history	72	DfECHCIBQiSdUbhBpF
hit by	72	QclBpf
hmm	73	EBhCijpB
hoist	75	pg
hold	56	EBQcVbgf
hold of	72	MdNdUcWbecpF
holiday	55	bBfbibpg
holiday and	75	HbQBbBgipE
home	59	EBOeWdiCkclcnbpc
homework	72	JgfehBielcpI
honest	48	EbFRMbUbYbeb
honest i	68	FBGCVeaeeBhcpf
hook	75	gjmboBpB
hope	80	WBZlpE
hopeless	67	DfGcKdiBlBpE
horribl	80	bEck
hors	67	pi
hospital	72	eBpe
hostag	80	QieCpC
hot	72	Dbpf
hour	42	EbJOUBabhBpz
hour and	65	BbaBfbhBpi
hour on	70	YBpe
hous	61	AcOcafpi
how	29	HcJdQBZBjclepG
how are	66	FBGcKbZDkBpj
how come	72	FbGcYclhpI
how did	64	DBYClkpC
how doe	60	AcJBXFaCjBkslBpH
how i	64	AbECMBTcVCdfilpD
how is	59	pe
how it	61	AcFbIhLcMcPbSCWcXCdbkClCpD
how long	48	OBPcfCjjpK
how many	50	MDjl
how much	48	AcIcJiTBVepL
how old	73	OIpm
how quick	68	jkpC
how soon	68	XCjopE
how they	77	IdOdhdpE
how to	66	DdIBOhQccdhgpJ
how we	75	LCMfRcdcpB
how would	66	FBJBPcSCcBjBlepj
how you	68	TcUcjBlmpB
human	66	MCUgaebccBdBgh
hundr	52	ABVDebpj
hundr and	64	VDpg
hung	80	CdDf
hurt	73	Mfob
husband	59	GcRcUBeBpd
husband doe	75	GdRJpk
i	12	HbOBSBTbYCbBifkeoBpe
i actual	67	FFJeQeUcYBjdkepC
i already	73	BKEdJBPBerpE
i alway	75	MCRBhmicpD
i am	32	EgUBeBidpH
i answer	73	edpj
i ask	72	HBIEZdlj
i be	64	JfQbTCYcacccjBkBpH
i bought	77	pg
i came	69	kdlDpg
i can	39	PeRcSCVbdIncpe
i cancel	75	HfIBpF
i chang	69	JBSfXBdcgdpB
i charg	77	ABVFpk
i check	67	FbIBJBOCPcph
i could	60	GiHcPdadfB
i did	63	DDkdlCpk
i do	36	GBMCQClbpc
i even	73	JdVdgcjCpE
i feel	73	CCUCcbdBibpf
i find	77	EdQBUbbfnepC
i fix	75	IBMCTfgFobpd
i forget	73	AeHdgBhbpc
i gave	73	DgGClCpg
i get	48	IeJDQcYBhcjBnbpe
i go	72	FBGfHbQcicjdpH
i going	73	AcHEVBXkYBcbjBme
i got	56	CbDCEeNdQbdeebhDpM
i had	55	DDEBOcaeocpg
i hate	64	CcIeUCYdbBdkpF
i have	32	EdHbJcMbPBRBVcjBnBpC
i hear	70	PBZCbbdcpf
i jump	77	IcaBbhgbiG
i just	48	AcBdGdHdIDJbVbpJ
i keep	65	CBFdHDIEJCNhQfbCmh
i leav	75	HDIBNCQlcCjd
i let	73	DdRBSdUdiB
i like	57	AcIdMeUmkBpO
i lock	75	HeSB
i look	62	AbVEWbYdeBhbnCpi
i lose	72	AcHBIkJCQbaE
i lost	75	BBDepb
i love	72	AcQBUCedpd
i mean	70	DbOCWbXBZBaChg
i miss	68	GcOCUcldpE
i need	48	HBMBNbSCVcWbYdaDbbfBgghbienbpP
i never	65	JbSHcDiblcoCpe
i notic	77	HBLBXeZdpC
i own	77	ICQkRdldpG
i pay	60	AcHCIBTpVEabpE
i pick	73	GbIgccmBpc
i pull	75	HepC
i put	72	QBTeagfelB
i read	73	HdIfnEpd
i reckon	60	ChEBOBUbYCjBpg
i remember	75	TBnDpg
i ring	61	QbUDecfdibpF
i run	72	FdHcTemc
i said	72	ZhjblB
i saw	69	GeZhpD
i say	61	HbIbRDZdfbgBjfkcoCpF
i see	61	JDXDZcbdebgbiBjkpF
i send	69	BBdbfdgcpj
i set	73	BiJBTcjBpf
i should	75	FCpd
i sign	65	BbHbIDKBRfXbfhjD
i start	70	QeXBfEjdpb
i still	62	IeQBabcbhckb
i talk	72	PfUDZedihBmCoCpb
i text	72	CCIBKcgj
i the	77	Fg
i think	60	MdUccBiPpt
i thought	72	ZbcfiD
i turn	69	Idcdpb
i up	77	HBVhpc
i use	70	BdGCTjWBhBmc
i used	77	pf
i want	49	HiKcRCUbaciipT
i went	73	ABGf
i will	36	CBICJBMcYChBiemBpt
i would	41	OCPcRbUfWckCnd
i writ	68	GCIbcBdiedoBpc
id	65	CjJcKcPcRfSdWBZbdceFpI
idea	64	XBYfadfcicjdkcpG
if	26	HbQeXeacfBghkBpI
if a	59	CcNbQBTbXBacbdcegbmboipO
if i	40	DbGeHeQcXEbDgBoFpD
if it	41	FcHDJcMcQEUbXgcCdbgcoppT
if my	75	CcTeWdpb
if someon	57	BbMbQCUcWgXBYeaCeDgEmbob
if someth	68	IDJdQcglpC
if the	53	HBQcWCXCcfgeodpC
if ther	73	TdWfgbhcoBpK
if they	54	CfHDMcQCUBXCbdoD
if we	54	HkMBQhXBYDgFjcpH
if you	46	IdQfTBXEZbaBbCccoEpo
if your	68	QhgcmDpd
ignor	73	XdbehipE
ill	64	TbiCnwodpS
ill have	77	MeRdncpC
in #	73	GCNFXBpi
in all	77	Jikc
in august	77	pf
in every	73	JfOdSEhbpC
in five	77	EckepD
in here	61	EFFEZbdEkBpv
in last	75	BeDCGc
in law	65	RDWBpi
in march	66	BcDeEEpc
in may	75	HecBpc
in my	60	BbQhVcXbeBhCkcpb
in november	75	pi
in one	66	JcTcbbke
in our	77	SemgpC
in return	77	FhSBXEccpb
in september	77	Eepc
in ten	73	EkhBpF
in their	65	ChLeOeWCaChBncpF
in thre	75	EcHcjepC
in two	69	QeibpB
in what	73	XgffkblcoEpF
in winter	77	EhMCXepE
in with	70	AdMeTBlBmcob
in writ	59	EBGBcCncpc
in year	75	DBpf
in your	66	KePCQCZclepF
inbox	70	BdCdJCNeRBbdmcndpF
includ	64	AJGbObTeZBgekencpE
info	62	QbWmnjpP
information	70	JcScWfffnFodpI
ins	66	HbYcpe
insid	73	PdeBph
instagram	63	BEOBYBeepn
instant	77	fCjg
instead	61	GcICKbNbOcTfbjeCpD
instruction	80	DBPfhbnCpC
instructor	75	FBReeemdocpG
insuranc	66	AdNCRBTdWcddpe
interest	73	JdMnicpP
internet	64	GeMbObXCgelcpG
interstat	80	pe
into	46	SikBmgpC
into it	70	SDWcflmgpH
into my	67	FbIdQBScWbpF
into that	77	KeTBZdmcpB
into the	61	WBZbbgiBpg
invit	73	SBciffldpE
invoic	55	DcmdnCpb
involv	67	NbQbVBfepB
iphon	77	NfXCYbmfpd
is about	68	MCOfiCph
is all	57	BfMbjdpC
is already	70	BDCBMeYbeb
is alway	65	FebCcbhBnCpf
is anyon	75	PgZebdgdpL
is brilliant	77	UdaDhBpd
is doing	75	JfPCjclc
is done	72	AcBdJcPCUfjBoBpE
is fine	65	CCMEncpc
is free	72	ADFGVckBpk
is funny	77	RckE
is good	67	eepd
is got	58	FgdbnB
is had	77	Ph
is how	67	AbLCTcUgVdaddbpL
is i	75	EeJcUdhC
is includ	75	AETDgCkpnc
is me	73	ABUdaBhcpi
is more	70	JfOCUhVbYBhbpE
is most	72	OdaBpb
is my	55	OCSfUBabgcpc
is never	73	CdKCoCph
is no	57	HfMcVDXd
is not	47	CBMdRbabpE
is noth	69	GBHbMeVc
is one	65	QbUcmdpf
is only	70	MjpE
is our	66	EeJBLbWcYbgb
is pretty	70	BBYBedmk
is right	68	fBph
is rubbish	77	HcoEpf
is someon	77	CdZebeeClcpE
is someth	77	UdVbbf
is stop	75	GjIdKBWcpc
is their	77	RdWceBpe
is thre	72	Ecacpf
is two	72	Rdpf
is up	75	ADHdJBRdjfpH
is using	77	PgXdpB
is very	77	GdWemdpF
is what	60	Uckh
is when	69	CDpq
is wher	77	Udmf
is why	75	FEGCUdlCpl
is work	72	GBMdPdTdXDjb
is your	47	FCGdPdQbXCfBpg
it after	72	AeSBVBjBndpj
it all	54	JcQeaddBedgCmCndpF
it as	77	edpe
it back	66	IdKcQfSBTbWcbBgcpF
it becaus	75	abgghelepF
it befor	70	IfPdccpB
it book	73	IdaemEoopJ
it bring	75	EBTeXFYhpc
it can	64	KdSgWDgBocpe
it come	72	ABJBTeYBccdcedhbjB
it cover	75	BcMdehmdpN
it do	64	JCLCYfaddbkcmBpd
it doe	52	BbCcFCGCHBXtbBeBgBkcmDpb
it doubl	77	DemBpF
it down	65	IdMeOCkdpC
it easy	77	JihepC
it ever	70	FCcddcolpD
it every	77	IDJdgehB
it feel	73	UfcbdC
it first	69	IjJCRGfCihpF
it free	75	AbFKVn
it from	66	IeWceckcpD
it get	58	CCIbNcWcgBhBolpC
it give	77	CCWCYgok
it go	61	AfNdQcYBaCbgdCeBkDmC
it going	53	CbIBJgZDaCcBdfhDjdpb
it handl	77	KBLccBeCkh
it has	77	AcBdQeVBmdpD
it help	70	KCXDYoZcgDjdmCpB
it i	60	AcHbZBhfkBpj
it if	68	HbIcQBWCbBhbogpc
it keep	70	ICQBbbddhBofpF
it know	73	YBkblBmlod
it last	75	CCDhpC
it make	77	YipB
it month	75	AEDBHfTdpc
it need	72	JbOdShVDdbgcmCpC
it off	58	bbffpc
it one	66	dbkhpG
it only	69	AcLBXBpg
it or	64	NeQbRbZBghkBmcpH
it out	66	GdPbQcTcXBcdgchcicpK
it over	64	ihjbncpF
it past	69	IdRlpJ
it quick	77	EijbpD
it read	77	dlmgnCoDpD
it rep	73	CCNcbGoi
it ring	66	pk
it run	75	BBIFJfPgmcpc
it say	57	CCHBWBXBYbZCcCdigBompe
it send	62	BBCfIdTBYdZbnDoc
it someth	77	JfhelfnBodpE
it sort	73	JdKCMeeDfejgpC
it sound	64	FDJCVdZCdkpg
it start	75	WBcCdfgepE
it stop	69	AdCCHGIBQBVBghpf
it straight	75	bddfjcpC
it take	60	ACIcjgmB
it talk	69	UDZBml
it tell	62	ZcdCkBoppc
it through	66	ECPbRdUdicnepH
it took	72	GBIh
it up	50	DbIBJcMbcbebhdiepD
it we	75	EfRbpb
it what	68	AiHBIdQdVDXbbdfcpH
it when	68	IcehgchCpb
it will	54	IBXpcCdffBgCjBmBodpf
it with	70	ReifpD
it work	53	AcPDXgeBkCmdpF
it would	65	FcLCMeRDVCYCacfcgchcjcmcndpD
it you	67	EBGBKDQdickklBmCpd
it your	75	ZHbfpd
italian	72	KCLDpi
itll	80	CdYemcpF
its	47	AeDBHDMbQBUccbddebgcjcmcpS
its a	66	LdMBOecbddodpH
its own	72	BBEhQEmi
itself	66	JiXcYcacoBpD
jam	77	pf
january	66	bbpi
jar	77	Vbpf
jess	73	DEpq
joke	77	CeEepB
juggl	80	eemd
july	73	VBph
jump	68	AeHBIcSBVCaBbdccfdgciDoC
june	69	Ycpf
junk	75	ChDcMD
just call	75	MceggdpC
just do	61	CeFcGcJeKdMcpJ
just get	66	QbaCecpg
just give	73	HcSBUBVhcdpD
just go	72	CeIffdhfpL
just got	77	heiBpd
just me	64	JCMbRbebhBpj
just not	72	BgMBQcijpF
just say	73	GeHgddiBocpB
just send	73	BdTdbdndpE
just sit	72	JEWcad
just start	73	AdJBPgTbjB
just stop	75	ABHcQggC
just tell	72	FfXckioD
just turn	75	OcZFpc
just walk	69	AdFcHcICMgXdlCpG
just want	66	CBJgYhdcjdpH
just you	72	GbQdScVBaBgehBpb
keen	66	CbDcPgRdSdUefhicjCpP
keen on	77	CBPjSgUcfBpF
keep	43	CeHCNbQgUeWBZbbbkB
keep a	72	IeQDWc
keep going	73	AbCgHcJBpC
keep it	65	AcCBPcQGUeWHpk
keep my	68	EbICLCNgQBddme
keep the	60	CBHbKCLbNBQcSDpk
keep your	75	NBTBpe
kept	75	CfDdMcpD
kerry	77	SBpi
kev	80	OeRepH
key to	77	QgScWbpL
kick	64	AFECSdTBVbfigBjgpC
kick in	75	AHffjb
kick off	77	DcfGjf
kid	49	MBRCaBeBpo
kid and	77	DcJepE
kid are	75	ee
kill	75	edpg
kill me	77	ecpf
kind of	70	FdXdkcpb
kiosk	80	Vfpc
kitchen	72	LERdpj
knee	70	DCpl
knew	80	DePelfpI
knock	62	GcMBObbeeCjelIpf
knock off	70	JbbblGpd
know	38	IcJBMbUbXbYBaBdchbmbocpE
know i	69	Qfdblembpc
know if	70	ZgabbcjflbpE
know it	63	CBIBUcWbXlaBdlhBiCpK
know someon	77	SdXCbhgdlB
know the	65	AbGdNbPdScUCYBcelcpF
know to	77	MfUCeeldmdpJ
know what	62	DbXBZDhjibkcob
know when	75	jemdoc
know wher	75	MiOBUBYChfpC
know who	73	UhmcnCpc
know you	66	FiGBPcXClepF
known	80	lh
kyli	80	ajed
lad	80	YBpe
lady who	73	OeadehpF
laminator	80	pg
land	73	bdldmcpE
landscap	80	QepC
languag	65	LiPCVBpc
laptop	69	BhGeKchdpE
last	40	DfVBgblDnCpe
last mob	73	DBGCHdXcgclB
last month	75	ABDCejpb
last night	73	VElDnCpf
last one	75	DGYdpf
last thing	68	CfDFMeYFcgddgchCpC
last time	62	ABCBDoECVBlbpG
last week	59	DDGcfbjbpe
late	65	EBFcUcph
later	60	AfErTcVCZbfBiFndpM
law	64	RBWfecpc
lawn	75	EjYdlC
lay	77	Vbkg
lead	72	BcCdYdfdjjpJ
leak	72	NBWeph
learner	69	KcmBobpg
leas	66	ACHcQBjCpp
least	77	IfVdpC
leav	47	HDQdcciepb
leav a	65	HcQDcGibnbpf
leav it	67	HCIfQDic
leav me	75	JccdnG
leav us	75	DBchgenbpE
leav you	72	CgcC
left	58	QgVggblD
left a	77	ph
left in	77	VopM
leg	80	ABVg
legal	73	QfWFcg
legit	80	FiTBccpF
length	80	Uf
less	69	GhVBdceCpg
lesson	66	BeEcOCUdhIpc
let	44	ScYBacfcippB
let alon	70	CBElOhVBcdiCpL
let me	55	MbRkSCicnB
let us	55	ABMBYCeBfbiFpr
let you	70	SdfBiemBpC
letter	73	OldhnbpK
level	77	JhLcQBkCpb
licenc	80	NDXCpf
life	72	DcHbQdXinBpB
lift	75	JdYepB
light	68	CcKcLCZg
light on	77	pf
like being	77	CgZCedgfpG
like do	77	IBNefekinBpE
like how	77	LCXedcjc
like i	72	HfUekipI
like me	67	AgJfXCcBdelbmBpL
like mine	72	PcQEXfpC
like normal	77	NjpE
like our	75	AdFeGBOePEUdXCiBldpE
like you	64	DdFBVCccdGkdlcpc
like your	75	DeWclcpE
liked	80	pg
limit	80	CgScbC
link	58	BcOccdmbndpE
link up	77	BcmfpD
list	43	Yepg
list and	73	JhNbQBVCYefCpC
list is	75	QdYcldmC
list of	70	ie
listen	61	ZlpH
listen to	73	UbZdlB
littl one	77	VBpe
liv	80	EfHepG
local	61	FBGjMeSBUGZCgb
lock in	62	HcTbpF
log	61	QCSmfBhc
log in	66	ICJcKBSh
log into	75	JCSe
login	54	NbSllBnC
login for	72	SBpg
login or	77	fgpC
logo	61	KjnD
logo and	77	IdKEpc
long	44	BBHhMcPCjppF
long are	77	HBjbpf
long as	73	Ig
long befor	75	jmpI
long doe	68	eBfcjEph
long have	66	HCKbPETdjHldpb
long is	75	AcHkjHpE
long till	72	gbjopI
long weekend	73	YCbcfbibjEpD
longer	77	JDVCjg
look after	55	ADBBDBGBJCQBUcVcWeekgc
look i	67	EfHbWbacdBefpI
los	77	aFpj
lose	59	HBIfMBOBQgUcamgCnBpE
lost	55	lBpi
lost a	75	lCpf
lost my	77	ph
lost the	77	GBpg
lot	46	GbJeOeVedBpH
lot of	54	LhVCiBpE
lot to	77	efignD
loud	80	LEpi
loyalty	75	BgKcTEpb
lucky	73	Odpf
lunch	56	DBFMJceCpr
lunch rush	77	EhndpJ
lunchtim	73	eepc
machin	57	BcScaDmBpg
mad	72	ddpf
made	59	GCVbXgeBlepg
made you	73	LClg
magnet	73	KcNfpH
mail	80	BdKBeCnf
main	63	KBMCWBnbpp
make	47	TbXe
make a	73	KdMdXeYDjC
make any	75	GCYgbDoc
make it	66	EgHbKBLBTdXCbccBdf
make me	77	NfUcZCpe
make the	72	EBRcYbfBph
make you	69	GfSfTBUCXcpE
manag	62	KcLdOBedfchipI
management	73	BiaBedpE
manager	62	ReSbadecncpF
mandarin	77	LfpB
manual	80	JfggnBpE
many	48	CcJBMfPfcBjBlB
many call	77	MkpG
many of	73	Pepe
many peopl	72	pi
map	65	KbYEjbpg
march	60	DBEFHdMbfdph
march and	77	Bf
marcu	80	pe
mark	68	BBOBcbdemdpf
market	57	BCCbDeEBWbetpN
market company	75	BBDgQCWeeG
marri	80	EBHjpB
match	73	FBKdWBYBdcmfpF
mate i	65	HbVfacccpM
matter	67	LdMdNcOceBhejdmdpK
may	69	UeeBph
mayb	56	ABElMbicpD
me	25	AbIbJfVbickcnbpL
me a	54	PcRcTbcckdnFpb
me about	69	GcPcQBmBpk
me an	68	NcPBVcXcjenhpK
me and	59	eCkbndpf
me anyth	75	nCpg
me at	72	AcEdLdigpG
me back	77	JBVfpc
me becaus	73	JDOBZcfelCpf
me do	77	JDYchhidpF
me for	75	FdJdUciepF
me have	77	ilnBpF
me how	72	UdVbYc
me if	65	DbHCQgXcdBed
me in	66	EeIeWcldpD
me it	73	CdFcJchdpJ
me like	73	Cehbkc
me more	77	JCXg
me not	75	FbUlpF
me off	77	JfZBpb
me one	73	AcGePiXDnE
me or	66	ABJcPcTcWdbedekBoCpe
me over	77	CdOdpc
me right	77	DjIdQdpK
me someth	64	FBUBXcibjBnspH
me that	67	AcZcnipB
me the	50	EbKCSBiBkcpk
me they	77	DeUlpG
me think	77	REeBpd
me through	70	ABVDfikkpE
me to	55	AcPcYfZBfepj
me up	77	Adde
me what	64	ACGbHcRCVdZBkrpF
me when	65	AcEkRDjB
me with	70	FeJcVeWcnBpD
me your	68	GcKCXefBnCpf
mean	56	FbJCOcadhbkKph
mean i	75	JBanhBpB
meant	65	OfaigdjB
meant to	66	EBagpe
measur	77	UdXCZBlBpg
meat	75	MeRceepF
mechanic	72	CcGBYfpg
media	77	GbKgecpF
medical	75	SeZBbe
meet	66	RjZepG
melissa	77	VBph
member	64	BBCcQBRBcdefpB
membership	77	BCGdHdmgpD
men	80	ofpC
mention	70	DBaccclgpE
menu	69	IbKfLBVCnDod
mess	69	DeIpJcNCQBSBbdpH
messag	40	BgCbWcZBbhcDdbjBocpF
messag and	72	AgDeUBbcodpE
messag from	77	dhhCodpc
messag me	73	CdJcKCUcbBdBni
messag on	75	NBZDbcnCpg
messag or	69	JdQbVbdB
messag so	77	dDnd
messag you	77	JBgghClenC
meter	80	AhTdfBjDpC
mid	70	EfIBgdhBpg
middl	68	AcEcMBpe
middl of	70	ABEdgbpd
midnight	70	WCbdgcoDpf
might	65	CbHbSBVcWBceeChdncpF
mile	77	dh
milk	75	YDpg
mind	57	HbYcZEbciepf
mind if	72	HBZEpr
mind the	70	EBUcbd
mine	53	NdObQupR
mine are	77	CdOoQDpD
mine or	77	QlWdpF
minimum	73	HjTFpe
minut	51	EnJcpC
miss	48	BeMcUBlb
miss a	67	CdNcOcbCkcpF
miss call	57	BBGBMDVcXbefpB
missu	73	RledmdpH
mistak	80	XBojpC
mm	80	iepb
mob	58	DBGdObPBWbYcedgckepM
mobil	54	KCNEOgpc
mock	80	KEZCpi
moment	54	EkeC
monday	53	ECRbfIpu
monday and	73	fE
money	53	AbDgFcTbjBpG
money are	75	DDVkjBpc
money wise	75	AbNBVjpE
month	41	AlHfMcVEebjckCpN
month i	77	Echd
month or	75	AEHmTepI
month thing	77	VcjepC
month to	66	AFecje
more	43	EBHBMbXbYk
more book	75	XEYGjekd
more customer	73	MfVccB
more in	77	IDQBnepd
more like	68	OfVCYDddjc
more of	70	HCaBpm
more than	61	CcPeUcYBhdpG
more work	72	MbPdXiYGpC
morn	49	FBpq
mortifi	80	CbcfocpG
most	44	MCeBlBpz
mother	72	EBfepe
mother day	75	fepc
mouth	65	UcXccdpD
mov	69	Eghc
move	62	HBKCQcRbYegBpd
moved	62	DDIbNbQeeDpg
mrs	72	NBOiWg
much	43	GbJeMbTBVijBpE
much are	77	JDVljC
much do	77	JcVEhf
much for	77	VcXenfpF
much is	69	AeJD
much notic	73	HeJCKBSDVEfepf
much of	66	JgVGecfchb
much time	65	ECJiVDfbpE
much to	77	CCJjOeccpI
much work	77	EBlBph
muck	66	IBJiNgVCggocpH
muck around	77	JoNBVF
muck up	77	JBgdhdoc
mull	80	RDihpC
mum	52	MBOBRbZBebph
mum doe	75	abeffC
mum still	77	NdOFRdaCeepH
my	23	KBNbRdSflcpM
my account	66	AbJBTgWbpH
my accountant	75	GdQbRdUBWe
my apprentic	75	aeeEhh
my back	73	Igpc
my bank	77	FcScdemCpE
my book	69	GdOcSCWdYehBpC
my brain	75	MBRCXBeghfnc
my brother	69	RdedpD
my business	65	NdPBQbUBebpC
my card	73	SDTkWB
my cleaner	77	hepE
my client	57	AbLeMbOCRBSBUbWjXBdbhBpD
my contact	77	DBQBSdWjgfhCmCpB
my current	77	NimgpF
my customer	55	CdOdSBUfWjaCcCdCpJ
my dad	75	MfNbRC
my daughter	59	BBGdeCpg
my day	75	IdJdVBmBpc
my email	72	BcKBbelcnDpB
my end	68	ACJCRBSBbBfdkepg
my eye	77	Fcpi
my girl	77	JedceBpc
my googl	67	AcIBNcSrYCfBpL
my hand	73	JdSBhjpB
my head	62	BBIBQBRcXBeBhiiepj
my husband	60	GCRkiCpE
my knee	75	pg
my list	75	DcIFJeWeYhpD
my login	67	DcQBSqWEpJ
my mate	73	DbGEPkSeYbpF
my mind	77	HfIciepJ
my mobil	68	MbNEOBRBbepC
my mum	66	CBOdRCpj
my name	63	HcIcMdQffbpP
my nephew	66	FcGcKbeembpG
my note	75	ZEpm
my number	64	MgNhWBXdlipO
my offic	75	BBRCakfcpC
my old	67	CcDgIhNBOCRBYbfchepK
my other	77	Rcgenf
my own	56	HBIcQFRgSBUkgCpB
my page	72	IiKdpE
my password	66	SrhBlBpF
my patient	72	OeUbWedbpC
my personal	73	NeULbcle
my phon	53	GeIdMdNDOCQbRDZDbHgdhCmfpf
my receptionist	65	RBbedceDhclcpC
my regular	67	LbMEOfUEWhcddepK
my son	64	RdScegpH
my staff	64	JcajgchcmBpK
my time	75	JkiB
my voic	73	ZpdJ
my work	77	MiQepG
my worry	75	QeZBbcceddpC
myself	52	BbFBGeSbUdehpM
nah i	68	DcECUgWcib
nah not	77	MBddicpc
nah we	75	BdMgUB
nail	75	pe
nail trim	77	pe
name	47	PEQfRBYclemBobpg
name of	75	NdWBnCpe
name on	66	HdICSblCpe
nan	73	DBOEpi
nasty	73	FeciocpE
natter	77	UkaebedBpL
natural	75	HhLedB
nbn	80	me
near	59	DfScph
need	35	JgKcMjQBSdYBadpO
need a	57	HdJCKhMCTficpJ
need access	77	SEpe
need from	73	FBJlSCUCiB
need is	77	CjEdMBccpE
need it	62	JCMbaBjemcndpI
need me	72	JgNcUdgdjBpD
need my	65	AbJDMBSgZbebpG
need the	62	JCMESiWBgbpf
need to	44	JCKBMERcVdWbfcgDpe
need you	77	FBGflBpf
neighbour	73	eBoBpi
neither	80	pi
nephew	64	BBGbQbekpC
nephew doe	77	KBeh
nervou	72	RBUipb
net	80	glpB
netball	77	KciBlBpf
never	45	Mcph
never again	73	DfNcpG
never been	75	MgoB
never get	77	KdUepB
never have	77	hepb
never heard	75	DfPdYbpK
new	41	HBKcNgPdYdhbpc
new customer	75	DfMgYD
new estat	75	IBpf
new patient	77	EBNDYcpi
new year	68	EDNBpe
next	46	ABECYbfnkBpd
next door	63	aCfDldpf
next month	75	ADEFYdfDgcpo
next one	69	EgfFlcpB
next to	77	LFfBpm
next week	64	AbEdHbfJpd
next year	70	EFGbHbRdYcaBfEmd
nice	60	KbMbZCccmbpe
niec	80	ee
night	49	CDDBhBpt
night and	77	DBlf
nightmar	77	DFhdpe
nine	56	ABDCVCWbpr
nineteen	69	Geacpd
ninety	68	ACOBodpj
no	36	HCSBXbps
no charg	73	ACVGpf
no contract	72	HfXBpG
no drama	77	efjC
no good	72	EiXnfChencoCpV
no i	66	MCUcpj
no lock	70	HVXBpp
no need	73	MEednCpc
no one	70	DcYcaBddhcpE
no rush	75	EDiJpn
no thank	77	HcefpB
no the	77	pf
no we	67	EBMbpe
no worry	65	HbfdhcpL
nobody	49	CcDdFcNBScXCZBeCnDpk
nobody get	77	Cdpc
nois	77	Xepk
nomad	80	Oe
none	75	DdOCWecbpc
normal	58	CBNcVfnBpb
nose	80	EBLCecnf
not	20	EdGfMcRbZBeBpF
not a	55	ElGBMCUdVchbidpJ
not afford	75	ECFDObRBVmabgcpH
not agre	73	IfRcZdobpH
not answer	73	CcbEkdlcoBpe
not ask	73	EBRCcBiBlBps
not be	58	CCJfKBNbOCShUfWbddhEoBpH
not chang	72	NeRBXdpE
not come	77	EhYBgepC
not do	58	EBGcOfUbdCeCodpE
not even	60	EeScXBYhcdhfpF
not for	68	HeMcVbacoBpg
not from	77	NCpl
not get	53	HbOCWBhboBpi
not giv	77	FBNfScpC
not give	73	NcQcSgUBWBecpG
not go	70	IhKCVd
not going	55	GBHBQcSCVBWcYBaedCifoc
not got	67	EGGCJbOffchejcndpK
not great	75	EpFCpI
not had	77	EiMeiBpG
not hand	75	NdSipJ
not have	57	EdHBJDNcOeRChBiBocpd
not hear	75	ZBpf
not i	67	GlSBWcdBeBpc
not it	60	ABCcFDZbcfdfgcpG
not just	66	CcGiIbRdWcXdpI
not keen	77	DePbUhpC
not keep	72	ACQBhdpi
not know	55	IBMBOcXCYbdDhcib
not let	70	MfScediEmc
not look	66	IdMDUBVBafbbedmbnc
not me	68	RlTdUCYbdgechcpL
not mind	73	OCUdZDaCpj
not miss	77	BdMjNBZBpH
not muck	77	IcJdNdOcpF
not my	75	ICPBRohCpd
not need	55	CcKBMKOCSEUCXBYdiBnEpy
not on	75	ccph
not one	70	CdFjHbSBXBpE
not pay	77	FcHbVCpd
not pretend	77	CEdBpj
not read	73	LeOhnCpE
not reckon	77	MfOfUCXepD
not record	73	pf
not remember	77	lgnjpH
not replac	77	aEpf
not ring	75	DhlBpb
not say	70	DCGBICRkSBiCpj
not see	63	CCEDMpOgPBRBSBUbWBpe
not sell	73	FCGBKDWEkepf
not send	77	nDpi
not show	75	Ybpj
not sign	75	HoIBRdibpF
not sound	73	JBXCdjpc
not stop	77	EqHBMBpH
not take	66	EeJBTBabnb
not talk	70	EcGBKcObRCUCdbpe
not tell	64	DbFdICNbVBgbicncpd
not that	64	BfCiEBGBdeobpE
not ther	75	CBPBQdcoidpN
not they	69	BcGcUBWBcedCogpH
not think	69	MfOhiGpg
not this	77	BCEfGeUBcefdpF
not to	70	CeFbGcIdRbbBiC
not touch	73	IgKCZBhgpD
not trust	77	FeWc
not turn	77	pi
not up	77	RiacpC
not use	68	BBGbHcMBOdWchfmBpF
not want	45	CkEBIbNdQbUCVbWfbfcddchBmcpZ
not work	62	DcHcKdOfXIaBgd
not you	72	FdGbSbUdVcZeldpP
not your	73	GBKgQdpC
note	57	WbZKpp
noth	45	DdFeXbpf
noth chang	69	INMBNdXh
noth get	70	BcIfZFpi
noth happen	73	DgRcXF
noth to	69	TdfFpc
notic	57	HDJBSCfCjl
notification	80	CdJebc
november	72	Eepe
now	42	DBEgHCfe
now and	66	BBTcie
now if	77	SBTfVdgB
now is	75	EkLBedpI
now so	77	AeTDedpB
nowher	72	BBDmYbpC
number	40	KENkOCVbXJYdlepG
number and	77	NFWgpd
number is	77	NopH
number off	77	lfpE
number on	65	Dcpj
number or	75	IdNhQBWCXC
number to	72	CcWkXcpC
number you	77	FdNCQcWdXdpG
nurs	66	RCWBaheehbpe
nursery	66	EcNbObXeacidpG
nut	75	Eekf
obviou	80	dopE
oclock	80	bd
october	72	pj
odd	64	VBldpk
odd one	77	lepC
of all	69	RBlg
of cours	70	pe
of day	77	je
of feb	77	fBpd
of googl	77	DdXbYF
of me	73	AcJeWcaBbdif
of mine	73	CcOcQGedlhpB
of money	69	DhVjXCpI
of mouth	67	MdXcpE
of my	53	JfLcObPbQbSDTbUCVCWDmgpB
of our	59	BCKBLbMBOhQcWBaceDle
of peopl	68	DcGfOBpc
of sale	75	BgYCmf
of thes	67	DeGdmcpE
of thing	60	ABDdPBcdjCkcpc
of thos	52	FcTbXDbckBpi
of time	75	EBMCph
of us	60	NeRhacbcdceBlF
of week	75	AcfdpF
of what	66	XBchmcnhocpC
of who	77	PBpf
of work	67	FdJgMcPcXCabpH
of year	70	DDEdph
of you	66	GcPggfpI
of your	57	ECNCPemBpf
off googl	77	pf
off if	77	CeQBUdpd
off my	75	EhkcpE
off myself	77	IjJBQBpB
off to	72	FdOeUbbdhBiBnd
off your	75	ZBpf
offer	63	ACFhGbPBXDlCocpc
offic	54	BeagedmBpH
offic manager	73	BCReaifcpD
often	68	CCICJcobpk
oh no	77	pf
ok	62	AdIbVbfbpF
okay	50	cblBpm
okay and	77	HeVcbC
okay so	69	pg
old	44	DbIcKbYdhcpE
old fella	77	LchepD
old man	75	CgIBKc
old number	77	IdNFpi
old one	77	NfgCpD
old phon	77	himB
old school	73	MdOhpG
older	58	NBOgUCpd
oldy	73	CdOIUdWcXf
on anyth	73	EcHcIcRBUdVepG
on board	77	KBPBReXehdpG
on christma	77	DdEBbgodpF
on everyth	77	ICNeQfSD
on facebook	75	BdKdOcpF
on friday	66	TcVBpe
on googl	64	FBKcZBlCpe
on her	77	aCecmepc
on hold	75	HggkpH
on holiday	73	bDeBgf
on i	70	VcZBpe
on its	75	AcHDQCXfgBmCph
on me	63	IdJcLcVeWCgjkBpM
on monday	75	FDVCpj
on my	53	JcNeQBRibbfegCiCjBmB
on new	77	HCYepe
on one	77	DdUd
on our	64	DbJeKDMgQCeEkBldmC
on paper	70	ReTdXinBpF
on reception	77	UBah
on saturday	65	MCbBeCpl
on site	75	BBRcbcgcpf
on their	66	BdCBOBUcWDaCkbpf
on them	75	OBWdpe
on thirty	77	TdVCpb
on thursday	75	Gdpe
on top	66	BBKCNBTdYeecmbpC
on tuesday	77	DBpi
on us	73	JCPCYdbcljpD
on what	77	FBVdkopG
on you	72	FcJdZC
on your	53	QCZgld
once	46	AjHbQbVCXbfCpC
once a	67	AFFcKdpg
once and	67	CcDCNeOcQcVCXdhcpJ
once i	72	ABCdEBHffEifjepF
once it	72	AbFCIEgcpk
once its	77	AiFDIeVDjc
once the	69	AkEiVDedpJ
once they	75	AcDcbBkfpD
one	27	cbpk
one a	77	pf
one and	73	AdOBpc
one but	77	DBcBeBpi
one can	75	ccpe
one day	75	QfgdoBpb
one i	70	NcdfeggdhBpC
one in	73	pd
one it	77	pe
one man	77	GbQbedldpH
one messag	77	CCODbepd
one more	75	BDYChfpb
one of	46	DdFeHbSBabibmcpM
one off	77	ADVcaBpf
one on	66	AcBcNCUbYcaclcpF
one or	75	GgMeVCccpJ
one page	73	HCKBkCpi
one pager	77	nepF
one person	77	GdUCbeeBpf
one that	61	GeSBbccD
one the	73	dcpf
one they	77	LgUipH
one thing	69	DcUEkcpp
one who	62	RgSbbCcCgBhCpd
one you	69	PhRbVdeepJ
ongo	75	ApQBTcVIpB
onlin	51	BdDcGbKdMCOgYccbkcmbpK
onlin book	66	DhObQcXceBgcmCpJ
only	41	UCpr
only do	73	QcRdpH
only got	72	OcVbcfmdpK
only if	75	CBpj
only pay	77	AEFBpe
only the	72	DBKBRecc
only want	72	AdHcIcVdpE
onto	75	KceelfpF
ooh	77	pg
open	49	cdffpe
open at	77	ge
open hour	70	IbffpB
open on	75	DdEBcCfgjBoc
open the	72	ceje
opt	80	CCHBpi
option	72	AjVekF
optometrist	75	PgYeabdBpB
optometry	80	BdWc
or	29	PcTcZBbbdcfbgcpF
or #	77	PHdBps
or a	61	PBTCkilemBnepD
or all	75	JeScTbpC
or am	77	PfcBmb
or anyth	63	DbFbHgIBKbPBSedBndpO
or are	70	PfQCZBfegbhcjcpC
or do	53	AgGbHCNcPBQDVCccgdkB
or doe	60	AcIcNBQCTBbCdjeBpd
or is	48	FbJCgepB
or just	59	GBPbXeacbcdb
or nah	77	HBKcNcPbmepD
or no	77	KnQBRcZcpM
or not	69	FDLeVeXcYf
or only	77	bdkd
or ring	77	IBJegCnCpd
or some	73	NfQfSDWBZdgepI
or someth	59	IBPgSBXBZfndpD
or the	63	AbGcPBVCaBbfpe
or what	59	WdYbbbjbkfpJ
or whatever	69	CcHBQcWhmdpD
orang	80	pf
order	58	BcEBRcTcdBgbpi
organis	80	fglgpC
other	46	PBRdVdXbpG
other business	75	Wdpf
other end	77	PDZkbepC
other half	77	Rbne
other languag	77	LfPFpD
other one	73	FfGBPDYbpf
other peopl	77	CbPcXe
other thing	73	idmbpe
our	32	BdIbKdMcQDRcSbXBYCeghBlfmdpZ
our busiest	73	DeEbgbjc
our client	73	EBJcWdYBeBlCpg
our customer	69	KBQfWlZBdclbpB
our diary	75	BcIdSBmf
our email	77	IBKeNbmdnCpg
our facebook	70	IBfekdlcpG
our googl	72	BDDfYCcBef
our hour	73	BcDcIBJjKceBlBpF
our instagram	77	BEekmB
our it	77	DCGcJBRcelgC
our list	72	DbYecelcoBpB
our market	73	DBKcQCRbVcek
our name	77	IcMCllpD
our number	77	NfWe
our old	72	DhIcKcNDOCYfmC
our open	77	IcKbfjpG
our own	75	DcQEYcgdhcpc
our page	75	BdIbKcSdecpG
our phon	73	BBDcNdlcmd
our regular	73	LcMbOdUDodpb
our softwar	77	BlGdeGmDpc
our system	75	BcDBXBmi
our websit	64	BcKGQBcceepC
ourselv	77	UhadejpP
out a	73	ACJeNcfBoepB
out and	72	Edpd
out at	73	EdfBhejcpF
out for	77	eefegckdpF
out here	72	GBXElBpc
out in	65	HbICLdTBYbgblbnbpc
out my	77	CgSeUBpC
out of	51	BdDcEBFbSCWCXcagjBpD
out on	64	EBOfVbbcpd
out or	77	fchepE
out the	53	FBHbKbXBbCddpi
out ther	72	ph
out to	69	AcTefbgb
out today	77	EkTdfdiCpM
out with	72	PBRBchefgB
outfit	68	DbFeGgMdPeRdWbpP
outsid	75	BCGeSemepc
outsourc	80	GceppL
oven	68	NCVhpe
over	41	AgGBScVBibndpG
over a	68	CbGcIbQdUBacbCib
over and	70	pg
over it	72	CEDdicnipH
over my	69	BBQBSlTbhdpF
over the	59	ACGGIbRcUdYCnCpd
over to	77	AjJcSBUeVBjCpB
overnight	73	jbpf
oversea	65	FcGfLPZBdcedgfmc
own	45	EbJBQoReSBUcfCgCpC
own it	68	QjRcpI
own phon	75	QBhfpf
own the	68	ICQdScWflcpB
owner	58	NBScUdWBefgBpD
pack	70	gioBpc
packag	67	ArBdFBGCQBkdmdpM
pad	77	ZFcfpk
page	48	DcIcKeLbQdSdXBYckBmCpD
page and	77	eepd
pager	77	ngpI
paid	58	AcCBDjVqXBeBkBpJ
pain	80	JgjCpe
paint	67	ickcpe
pair	80	pg
panel	80	FecBpc
panic	77	hfpd
paper diary	68	hfmCpc
paperwork	68	HDJcSBTgfcpc
parcel	80	dfpd
parent	56	CcKcMbODScUfWbXbcceDlBpE
park	51	DBFCMBlBpk
part	55	AdcBhbkd
part of	67	GdKdTdWcid
particular	72	IcPdaDlBmgpc
partner	55	PCQBRiTBUBechciCnb
partner doe	75	BBRIecibpn
pass	62	MhUBWdbBecohpI
passport	80	DCpd
password	52	QBSqcBlBmbpC
password for	75	BBpg
past	54	RfYbiBlc
past my	75	ICRepD
past the	69	RBYcpf
patient	57	EfJcQcRBYbaCbbebpH
paus	73	HhIdcB
pay	43	FdTbVcefpI
pay a	69	BDeppG
pay by	77	OfVCpE
pay for	61	BeDdKBTDXbYceDpf
pay it	77	TbnDpe
pay the	67	RcTCVbeDpe
pay you	66	AeGdTFVjkBpJ
payment	66	TzpU
pear	80	HfgcpF
peel	80	JBLCNBpi
pen	80	IBgBpk
peopl	32	CfRBWccdkbpE
peopl are	64	CgGBKbOBWcoB
peopl ask	67	WBYccDpk
peopl back	77	MdXgpH
peopl book	72	UemdoB
peopl can	75	BdCDdepe
peopl come	77	CCMeaepD
peopl do	69	FgNDOC
peopl find	72	Mf
peopl for	68	CBWBackdpe
peopl in	67	CCScUfYcaBcBhd
peopl just	73	MeOCpe
peopl look	77	GBYdafpD
peopl off	73	CgWDcCdEoc
peopl ring	65	CBNCph
peopl say	77	Zepe
peopl see	77	YhpB
peopl still	73	LeacgchbpF
peopl to	68	BdCBOCcg
peopl who	64	CCKBOePBceicpb
peopl will	77	CbXecdpB
per	66	AdCBGcVmpC
percent	72	VCpi
perfect	68	Vcpg
period	73	AcHtfBjDpD
perm	77	kfpb
permission	80	ICQeSBZcpd
person	51	UgWBacekgchBpF
person or	77	UBagbCkc
person who	77	Rdaeec
personal	62	MBNcUiacicpL
perth	80	KdeEhf
pet	65	RBUbdcpj
phon	34	BbGBKcNiOeRCTBVCXCZdhcpB
phon already	77	BgCceBpB
phon and	64	NdTBadeCpj
phon at	73	ZCaede
phon bill	77	TEVDpk
phon call	73	CeDcNCOeUbgBpE
phon company	70	BhDFHfNedceBpb
phon for	77	NBbihc
phon goe	68	kbmcpd
phon here	77	Kcpe
phon i	75	ICNdpi
phon just	77	NBZd
phon number	66	FbHcNfOBScWbXHpK
phon or	73	KeNBZdbchepC
phon ring	75	JeYClfpB
phon so	77	FeeehcpD
photo	46	JcKDfHnEpl
photo and	69	HcIDJdKBfbpD
photo of	59	DbKCQbScbdfCpe
photograph	80	Kepd
physio	61	PCVdWbXccbpe
pic	77	nGpd
pick	48	EdUbbbgbpF
pick a	77	BeXgiepI
pick it	66	dehgpd
pick up	56	EBQcWbZNaigcpc
pick us	77	lfpC
pickup	70	EcOdiBneodpE
pictur	72	IeKd
piec	75	FBpj
pig	72	Ff
pilot	70	ApFHVMph
pin	69	SEYcph
ping	73	BgCpOBUBbcpM
pipe	80	bkfBgDoBpC
pitch	73	GpRdagpN
plac and	73	CeDcRcpG
plac like	75	QBlgpC
plain	72	LchBkfpe
plain english	77	kepe
plan	60	FBGBKdNdUbebfcpe
plat	72	BBJcMfkd
platform	73	BiGemgpJ
play	66	IBZkfdgcjBme
play up	77	HCZBgdpe
pleas tell	77	CeJCNihepI
plenty	65	LbOdic
plenty of	68	GbLbMBOjUChB
plug	72	KCSbfdmepb
plug into	75	KBfBmg
plumber	68	EBPbYceCheiBlcpc
pocket	72	ChNeVDZeiCoe
point	58	GbMePcXCYcndpC
point of	70	BeGdMDUfYbmenBpH
poke	77	MgRBienepC
pool shop	72	GfKbNdPBXcjBkcmcpJ
pop	58	EcOBPcXBYBZfhbngpH
pop in	77	LeOCPcUe
pop it	73	PBRcZBnkpH
pop up	73	PdYDZghdkepJ
port	77	Nj
pos	77	BleChB
possibl	73	EdYfjdpH
post	49	BfDcIcJcKKMCQcncpB
post offic	77	UBpi
post stuff	77	YdkdpF
post the	75	DcICKEpe
postcard	80	ph
poster	77	KhlBnC
pot	80	pe
power bill	77	TCVfgB
practic	69	BdRhacpK
prefer	70	GdOeUeeCpD
press	75	dggdhfkBmBoDpE
pretend	70	CDSBUBWcbdoBpm
pretend to	77	UCWdbh
pretty much	77	MCVCpj
previou	80	DiedpD
pric	49	AhJdTCVipE
pric list	65	ACJeKbVGYBnCpn
pric on	72	ACVjbcncpG
prid	80	UjaeeBpF
print	61	FhHDKiNBOcWBmbpK
printer	77	KfhcmB
privacy	73	ScVCWxpP
privat	80	SCWicenCpB
priya	70	ph
probab	59	EBpk
probab the	77	pe
problem	61	EBJbMgTbUbhCmd
process	77	JcUefbjepG
product	77	DCFjVCkgpC
professional	80	CcKepC
profil	77	BknC
program	63	BnZdafeCmfpM
promis	64	DDbcoi
prompt	77	cglf
proof	77	XhhcncpE
proper	58	GcKcUcVcWbgBhBienhpN
prov	77	EcKFXhpC
provider	77	DeGeNbefpG
pub	68	GcYdZBaedcgc
public	69	bfcdgHpc
public holiday	70	bdgGpd
puddl	80	pe
pull	62	FcHgJcQBcdhdmboB
pull the	75	FfHcQbmcpH
pup	80	pe
puppy	72	BBECMdph
purpos	77	PCUfZclhpF
push	70	CHYiaiiepG
pushy	75	CmccoepQ
put	44	Bccble
put it	59	cBlCpe
put me	77	Dj
put my	73	BeHeIDQCdbfdlC
put peopl	77	cBofpB
put the	68	ZcaCcdpf
put you	75	DBlrpF
py	77	aBph
quarter	66	AdEBHBThpf
question	61	VcgbkeoB
queu	69	EhMdVCfcjfpJ
quick	55	JBXBfCjekdpc
quick can	77	KBfegejdpC
quiet	56	MdXgYbjBpf
quit	77	FBHiPdQBkfpI
quot	52	BdDBFBKBVJaceBocpn
radio	75	Kcpe
rag	80	VflCpc
rain	66	VEgblBpl
ran	68	DBMdNePepC
ran the	75	MBNgpE
random	73	NeWdldpC
rang	64	DEOcpj
rank	75	YtpL
rat	73	FBPgcipD
rate	66	AbTBXhcckB
rather not	75	CcNcSbUEccpb
reach	77	begepB
read	48	LeZbibpD
read a	77	LcOfdDmcpF
read it	66	LcWBph
read the	68	OeScWbmbnE
read them	77	CDbBpl
ready	64	CbLBQbUcfljbpG
ready for	77	fjpG
real estat	75	pg
real person	77	OBUgWBbCdgeC
reason	67	GeUflkpM
recall	77	BmeB
receipt	73	OBTCpf
receptionist	57	GeadbdpE
reckon	47	GcXbYdcbjbpG
reckon he	73	GjREYcpG
reckon it	69	LbXkYBddjcpP
reckon they	73	GdOcRBUBYdabpC
reckon we	75	KcLcMcYdZBpD
reckon you	75	KdPgWcacjepO
recommend	80	GhYeeBpC
record	53	FBPcWKZtpF
red	80	DdZjpG
redo	80	Kf
redundant	77	ak
referenc	80	PteBpL
referral	80	MdllpJ
regular	54	CdLbMEObUJWbYdccdb
remember	64	SdTdnfph
remind	75	KbkBpj
reminder	50	BcCdDeLbmB
reminder for	73	bceepg
removal	72	EdGCPeWcXepB
removalist	77	NdPfYepC
renew	77	ADHgpc
renovation	80	EfjCpB
rent	69	ECQdpj
rep	46	BbGbNbWCXbbrcbdcoCpN
rep come	75	LcZBbFiDpj
rep in	75	OeUcbFoB
rep to	64	NfUBXhbLccdDecoc
rep with	75	BcgepD
repair	77	jDpi
repeat	73	DdMDddpg
replac	64	UBYCZBatdBeBpc
report	80	EfkepB
request	72	CcYdcdmcpG
reservation	80	BdmgpE
respons	75	BbbugCnBpH
responsibl	80	JjbegcpF
result	67	XbfDjikbpK
retir	66	OcechcldpF
retirement	77	Oh
return	68	FgSBXBcbpi
review	46	BbPCQbVcXcYccKkc
review and	70	DbMcQbVbYdcFeBpc
review request	75	CdcCmdpC
rid	75	aicddC
rid of	77	ahcedCpD
right	43	EcQGYClCpk
right and	70	AgVdXbpH
right down	77	EDpm
right i	75	YDiBpi
right now	62	EtMbQBZbfEpR
right so	75	ffkhpG
righto	64	FeVdZbab
ring	39	gBpp
ring at	69	pe
ring back	77	MgbB
ring every	77	DBUdefpE
ring it	77	NEpg
ring me	65	AbEeGgJCNbOcpH
ring out	68	kDlb
ring peopl	72	McUDkepb
ring the	67	NdUBbdpE
ring them	67	UjZB
ring to	75	ddfdpb
ring you	66	JbgJhdidpd
rip	77	DoFEGBcClB
road	59	ph
roadwork	75	pf
robot	60	DbVBaBbddCph
rock	80	Df
roll	66	AfHcfejbpC
roof	66	ReVbpe
roof and	77	VfpC
room	59	MBpm
roster	65	mgnCpg
rough	61	Abje
round	56	LcPedbpE
round here	64	LdOdpC
round the	72	CCPcpg
rubbish	66	HbKcZcbbcdgcoG
rude	73	GdUcVepD
rule	68	PcWCck
run	42	AcPeSbVdkbpI
run a	67	FdHcPfhcpC
run it	64	IcQeRhVDeEiBpC
run me	75	JFVuZCfCpC
run my	77	CcDdIEJfSepD
run off	66	EfIcMcNcScpE
run on	75	McPdXdmdpE
run the	65	RCSCVBadefhcpc
run this	77	JcLHRhVepE
rush	62	EdhBiBph
sack	77	Qfag
safe	64	SbWgpC
safety	77	gdpb
said	54	GbZglDncocpB
sale	70	BfKcYcmepI
salon	62	MbNcWcXjbbmbpL
same	45	GbMbNeXDobpe
same day	66	ACfgicocpC
same number	75	MeNF
sampl	77	ncpf
saturday	51	MCpl
sausag	70	CcKepd
sausag roll	75	Ccpf
sav	77	NdZhdBpC
save	68	NfObadlBpf
saved	67	BeIeWcZcnE
saw	66	DBGcPdZeldpB
say	37	HcIfRbVCZcbbdcgckBpC
say a	77	VcabbekdpH
say gday	77	Ue
say hi	77	pg
say i	69	AdHdICQeVC
say it	67	HCQEXibBdBgiodpC
say so	77	HeIcRBpf
say someth	66	Zcoe
say that	77	ackLpg
say the	68	AfICKdVcdBoepE
say they	70	GgOCbmdBgcpH
say we	77	MbfeoKpc
say yes	59	ICRjWbZBbccBfcifobpP
scam	68	CBFoNbVBcBpI
scar	68	CCDbceiBpk
schedul	77	BimgpH
school	48	Obaepf
school run	77	pg
scor	77	cj
scrap	77	DDMeWdpb
scratch	72	EjHBKdNBQkfBjBpE
scream	77	ddpd
screen	61	JcNcOeSBYbabbChjpR
screenshot	65	nJpq
screenshot of	77	pe
script	75	RBdlodpd
scroll	80	CdOgYfpI
se	65	FhQbbcfbjdpE
search	70	XBYneBpE
season	60	EdYbjdpe
seat	67	XbYbpg
sec	66	iDpm
secur	80	SfWgZDpD
see	40	KBMbSbWcbciejd
see a	77	NeZg
see how	67	EEdBim
see it	59	IdNBWCXcbDfbkbncpF
see my	72	OcSDWglepH
see our	77	SkWcYemC
see someth	73	BBJCjnlcnBpD
see the	61	HcKCOcbciClCpj
see what	64	MdRfZcbckCnC
see you	67	lBpe
seem	67	CeDbGeMjVBXdldpU
seem a	77	CgFCMBXecc
seen	62	NbOCRbTcXhYfbbkcnBpH
sell	57	ABFdGeHcKbQdSCWKZDkfpg
sell the	77	HfQfmCpC
send	37	BebcgblbnhpI
send a	62	BdJd
send an	77	BbTfpF
send it	60	NBRengpI
send me	50	KDObRCbBnKpu
send peopl	75	Ybocph
send someth	73	IdbehcncpC
send text	77	BgNcOcpE
send the	63	BCDbTCbbceecfCmCnbpc
send through	77	IBJCTdfdnbpF
send us	67	KCSdYCfBlBpi
send you	64	PClnpK
sens	72	LfXBbDibocpd
sent	66	BBDeHBIicdkdlgpK
sentenc	80	MBPBkg
separat	72	QeTdke
september	73	pg
servic	57	DbIdVDeekkmBobpD
servic is	77	BfgehCkC
servo	75	pg
set	44	BcSbVdfegcpG
set it	57	DeJgKBPCQCVBpC
set me	77	UdVf
set the	77	BeLbhc
set up	55	BdDCIbJCKcPcQfeEfE
settl	72	EFTnidjD
setup	64	ACGdKbMdQdTcfCjGmhpD
seven	60	EdTChcpj
shall	80	fgnB
shampo	80	JgKepD
shannon	73	SCpm
shap	80	HfgcpF
shar	64	BcSepc
sharon	77	adlepD
shaz	75	aedCph
she	42	UBeepi
she doe	68	aCph
she get	75	CggepF
she is	54	aChBpi
she would	73	pf
shed	72	afiDpg
sheet	73	GBKencpc
shell	80	IdTfVepD
shift	68	ABNBYcacdBhejcpb
shock	73	Kdpi
shocker	77	DFVcckpB
shoe	70	ph
shoot	69	EbnqpL
shop and	77	MfYDdc
shop like	73	UeXckbpd
shop name	77	WCnDpj
shop on	77	DBjhlcmgpC
shop you	77	PCjcndpD
short	62	EbKdMcnCpf
should	58	ABFBGdQBUdYBeBfepe
should be	75	GCKbRdZBeBfCph
should i	72	SbXdfjpI
should not	77	GcSBUdod
show for	77	DBpg
show in	77	LdMepD
show me	62	HbPdhekcpC
show my	77	RbgdnhpG
show the	70	RenBpb
show up	67	CeNcYGjfmhpD
show you	70	RCiCpk
show your	77	pe
shut	59	HbYcdBobpk
shut the	77	ICJCff
shy	77	DncdpI
sick	66	CeEbocpe
sick of	77	CcpF
side	54	GbJcUbhBpk
side of	68	KbNfUdebpL
sign anyth	77	HpICJBfBpJ
sign for	77	LCpl
sign in	77	HCSonCpC
sign on	75	PlpF
sign out	75	MdNdcBlfpL
sign someth	77	ICRdWcfdpf
sign up	60	BcDEHfIBVCjepG
signag	77	KcNgjCpC
sil	66	CcccdboFpg
silent	77	pf
sim	80	NlpF
similar	77	DfFBGhPgXCpI
simpl	70	JBLeXBaBhjkdpd
sinc	51	DBEbKBMMNKpz
sinc befor	73	MbjBpf
sinc my	75	MDNfpD
sinc the	72	BfMBVepG
sinc we	75	pd
sink	77	beib
sister	62	GbMBRdVBeepd
sit	49	EDHBVdhcmdpe
sit down	65	EKUbecfcpf
sit here	77	pg
sit ther	64	JEbbpj
site	56	BkKEQcWBYcbbgbmbpI
site and	77	BCIeQeeCpb
six	50	ACJbpl
six month	66	ADBeDcGcjbpG
six week	72	ABECjBpj
sixth	80	nBpe
sixty	60	OEhbpe
sixty five	77	OfpE
size	72	McPdVfddhcpM
slab	80	EBGfpc
slam	73	EjpC
sleep	62	iejbpf
sleep on	69	HBigjBpC
slip	77	aBpi
slow	67	NBhdimjc
small	59	AcGdUbXFeBfbpe
small town	77	CdMdWcpE
smartphon	80	OkhBpG
smell	66	FcVdXBdeoC
smil	80	DdMDUdpC
smok	80	Xi
smoko	73	MeUEadeepF
sms	77	BfnfpF
snak	75	pg
so can	73	ABEcGdLcNdTeUBnbpE
so do	69	AeHBICJdacfhgBidpF
so he	75	RmecpK
so how	65	ABPBTcVhWfZBpE
so i	44	HeRbiBph
so if	62	ABHEIcLbmdpd
so let	77	pe
so much	75	VCpg
so no	75	GCHdaj
so nobody	72	SCWepd
so noth	77	BdIcpC
so peopl	72	CBKcWCpe
so say	77	AhWCbcpC
so they	66	pk
so we	63	BCMClBpq
so what	50	ACFdGbNbVlXBZBfckfpI
so when	69	AeTbfGjhpC
so wher	68	FdWeYclBmcpC
so who	63	FgIeSeabbfgehDpN
so why	75	CgFBGdMdYBlB
so you	58	QBSjXceCgckglBnCpJ
social media	77	GbKeebpF
social post	75	CcKBQgeCkc
softwar	53	BoGcadeEkcmgpJ
softwar doe	77	BkGeeBmDpB
softwar send	77	Bg
softwar we	73	BGDbGdVBhgmbpD
solar	80	Fe
sold	69	CbScWLfgidpe
sole	75	Vdpi
sole trader	77	VeXBpc
solv	80	Ml
some	44	CcDcGcJCKbObiblcpE
some day	77	GBpf
some of	58	FCGcIcLdOeabiBpE
somebody	61	ZcadbccbeclgnCpH
somehow	77	NjWdZdpE
someon	38	BFDbMCacbdekgdlbocpL
someon book	77	mgpb
someon else	65	GkPLScVBef
someon for	75	BLMCetpG
someon get	75	CiNebdcEgdjCoCpC
someon i	77	PhdChcpC
someon in	73	KBPcUfZedCeBgc
someon messag	77	CBUdbCdfoC
someon on	75	KdSBabbclBpb
someon rep	77	CfHBbjcBgBoH
someon ring	75	CcWgkipF
someon to	77	KbafobpF
someon who	66	KdPbWBbCccdBeEgDokpi
someth	38	FcIbKbVbjcnipY
someth and	77	behcnc
someth else	73	FbLDUgeBkd
someth goe	77	gmpK
someth i	66	FdGfJdUBZBnjpE
someth like	63	DjFBViXbjckBnDpL
someth off	77	GcZeoCpf
someth that	75	BcMecDjdmcobpD
someth to	69	acibnopF
someth up	77	IoTcZcoCpB
someth we	73	EBKBMlbdhBifoepG
someth you	70	KpPcScXBnCpH
sometim	64	CBOCobpo
somewher	55	NcWcYBZdbbfbne
somewher else	77	CfGdQbpC
son	62	LBSbeepb
son in	77	eipD
song	80	jhpc
soon	65	EBKCXBfpjjpK
sooner	75	OeUopH
sorry	49	EhiBkd
sorry about	70	EBpe
sorry i	69	EgpE
sorry that	77	EBRBpj
sorry we	75	EjMBpG
sort	47	KdLcMbQBVcecfbgdjdnBpH
sort it	72	OdTdYcggnBpH
sort of	54	AdKBLBMbPeXbZbeHgClcpB
sort that	75	KeUeedgcpE
sound	48	FiVcdqpH
sound a	77	FgLBdgpF
sound good	70	FFXcdGfbpg
sound like	57	CdJbLBMfZCdb
sound natural	77	Lf
sound too	75	FiXBdDpG
sourdough	80	FBRCpk
spac	77	bcpf
spam	73	CkFJWf
spanish	80	ACIBLhdD
spar	72	CcJfVdpF
speak	58	LBUdZcdeeCpD
speak to	72	LbOcUfmDpD
special	68	GiIblbpC
speech	80	ZGpf
spell	70	IBndpi
spend	72	IdJbRdVc
split	77	QdTBpc
spok	77	MBUFZBpl
sponsor	80	IBQfpc
spot	59	ECRBTdabdbicpd
spreadsheet	69	AcBcJBQcmdpe
squar	73	ABBEKcSCTepk
squeez	77	EeFBpe
squiz	73	PcXepf
stack	77	WeXdnCpe
staff	51	aigbhflcpD
staff member	77	UBaccipC
staff will	75	OBaehjpE
stamp	80	GBpf
stand	64	CcXedcibpc
standard	75	ABEBdepc
star	65	XgYBcmoCpH
start	43	EEHBTcVbfCiCjipc
start at	73	fBpg
start of	75	ABHCacpe
start on	77	ACfBjf
start with	62	IccBddiCoBpi
stay	51	BBIcNkQjYc
stay in	69	IdNCQERbZb
stay the	75	IcNgQDRDSCYB
stay with	73	NDQmWDmbpD
step	65	AeECWcbcfkoBpH
stick	60	DDaBncpm
stick it	75	KBNBnCpf
sticker	72	KBNFVCpj
sticky	77	SCWfZDhdpC
still	40	NePbRbUBaehcibpB
still be	75	Gdai
still do	69	Xehbkcpb
still get	73	DeNeUBWdYBgciB
still got	64	NbOd
still have	73	HBQdpB
still need	75	NBambbpD
still not	77	kfpc
still pay	73	AcDcHcOfTCVDpB
still ring	75	NfOC
still the	75	NDpj
still use	77	NBOlmcpG
sting	77	FjpD
stock	68	DcKbddmcofpF
stop	47	CbSbWcbBgdpF
stop it	66	ClHCQBgepE
stop work	77	DeXBgc
stor	68	KcOcQeScWGec
storm	69	gBpj
story	70	FcGBPBVBpi
str	73	HeRdpC
straight away	64	AbCbUBbbdcjBpe
straight back	75	pg
straight into	75	AeFBpb
strap	80	EdhDpg
street	66	MbOCpf
stress	77	MBpd
struggl	80	VBhhlgpG
stuck	60	JbOcPcQbZbgejB
stuck with	73	HbNePdQcgBjC
stuf	73	JeKcQfgihBpK
stuff	45	IcKbQdScgBhbmbpJ
stuff and	75	BgLdOceChdmBpB
stuff is	73	GCScUlXBcgmD
stuff it	77	cchfoC
stuff up	70	Edoe
stung	73	DmHcPdeFpH
stupid	80	dfoDpC
styl	80	BeUhpG
subscription	73	AgHCQckf
suburb	70	LfYbpc
such	77	Fepc
sudden	77	LBcgpe
sugar	80	pe
suit	62	ECHBMcOeTdUbpf
suit you	75	pe
summer	67	EEMcYcgdpd
sunday	54	BBbEncpj
sunday and	72	ge
support	77	GcgtpS
suppos	72	KbQdbbmB
sure	56	Xecbpe
sure i	77	CeSdiD
sure it	77	GBOeXrpI
surgery	77	be
surpris	68	FdIdcBpf
swap	66	BCIdKBNfamebmBpF
swear	73	IGLHdepn
sweet	77	MgpC
swim	80	iepc
swing	80	RCiDpj
switch	57	AbBCGbHDNgZepg
switch it	70	HBICZCfBpk
switch on	70	ACIeNCVCfCji
swor	77	DnpD
system	50	BjDeNbScUbbbeCmipO
ta	73	pk
tabl	64	KeRBkdnd
tablet	75	BkJcYBeChcpE
tag	75	Vepc
tail	80	FfLcVBpF
tailor	77	FeYeaflCpC
tak	62	ABEERbTeZcabdBph
take	40	HBJbTBYBdBjgpf
take a	60	TBVBYbjbph
take care	77	BeedpD
take it	66	HdIBKbQiabeBicjCnepM
take me	70	jCpi
take my	77	UBph
take out	77	JeVdgejCpC
take over	70	ABIgShbciDjBpH
take to	75	fdjcpE
take you	77	jGpi
taken	80	PgRBpb
talk	43	UfVbXcZedeldmCpN
talk a	77	DgPcVDZcjdpF
talk about	66	ObZhadkcpC
talk it	75	RiUciCoB
talk to	53	EBKbRCUkZDbbmFpe
tap	61	TcVcZggBpI
tape	75	Zfpb
taped	80	RBZgpb
tash	75	ee
tatto	62	FBNbPfXclbmcpF
tatto studio	75	NbPCXcccddlepF
tax	67	EgTlVDpG
tea	73	UEpj
team	62	BBGbIbKcaebbgdhhpI
tech	66	gihiiCpD
technology	75	ECJcXBaehhpH
techy	80	OjefhEpC
teenager	77	FeGCVepb
teeth	77	KfRCaCcBhiojpD
tel	73	AdDCFcKdOeQBdBhCjB
tell	42	BcGBIbdcodpI
tell me	51	FeIdNbOcUBjbkcoBpP
tell peopl	73	BcZebddBoEpC
tell someon	73	eBoipC
tell you	60	FCHcObScVcZdiblgoCpB
templat	77	BiQmdGpG
ten	52	pq
ten a	77	ACpf
term	62	HpTDjEpB
terribl	80	pf
test	66	IePdpk
testimonial	75	PhXfdBnDpG
text	38	BcOdWCbcoB
text and	77	QfdB
text back	62	BebkddoCpH
text come	77	NgTB
text from	73	CiNCOBUcdc
text me	66	OCeckBpi
text messag	77	BCMeacbBpc
text or	73	LBXebCkcmCnBpe
text peopl	75	BdDeWdkepK
text the	73	CcNenBpc
text thing	75	BcXgkdpF
text you	65	gglBpd
th	73	pd
than	48	BBGeSdYDdBpi
than a	70	OdPcVgpG
than anyth	77	ZCpf
than me	75	GDRdpe
than the	64	GkNbVBpd
thank	51	ECMbUbpf
thank for	62	EBUBlbpl
that alright	73	JdNeSdTcmepI
that app	77	JBZekC
that doe	68	BmDBMcdBpD
that go	73	NdbblCpd
that goe	77	BdWe
that going	72	JcNdTbVeWchepC
that how	73	AcFeIcafjBlfpF
that i	62	FcQbXbabbcdchBkbnboCpI
that number	73	jDpk
that off	77	UdZkadpG
that one	60	NBpr
that phon	77	SeZmpF
that put	77	BeCblepG
that right	72	EBPeTdcd
that side	75	RDUfbc
that sort	70	DbKBRdaccdkB
that sound	69	dFpg
that stay	75	IcKCNknBpC
that still	75	abpg
that take	77	Yeaded
that they	73	CBGlOckBpG
that thing	66	WCZpdB
that up	68	EbKcPBXeYdacecpG
that way	77	UCVdedhkpF
that what	73	AbBbFeNdVCdceBkB
that will	68	BcMeaBpe
that work	72	FcPcSCVckDpe
that would	67	CcXgph
that you	67	ABKgNCRCUdedlg
that your	70	gcmCpf
the #	69	pe
the account	73	ACBhPBQkSDTCVcpH
the accountant	66	QdRCTeZBmb
the address	72	KbWDYDnCpj
the after	73	gDlc
the agreement	77	Hg
the ai	77	WfaCdDpl
the answer	73	BgMcXBbeoepK
the app	72	BFLbQdhBpk
the appointment	77	OfpE
the apprentic	73	RbhFpd
the automatic	75	BeICQckc
the averag	77	OlpD
the back	55	EBFCMBVBbDdBgdiBkcpg
the bad	77	FeIBVgcfpH
the bakery	66	PcheldmcpB
the bank	75	SCdbpf
the beach	77	ph
the best	68	gBpi
the bill	69	ADRdTjVEjB
the bin	72	BbHDph
the bit	73	HdSeUdnd
the blok	64	DcKCLcQBUcYbcbpE
the book	51	OCQdRBeBpb
the boy	75	bchfmepC
the business	62	HCNbPDRbTipe
the cafe	73	CdQbVfaddBlfpI
the cake	77	BdKipD
the calendar	67	BEOgmDpe
the call	64	UcZBgCpf
the caravan	67	MCWBpj
the card	73	NCSdTEpf
the catch	70	FoVDXbcbkEoBpG
the chair	77	EdWdZdeBgdpF
the childcar	69	MfQcmfpH
the client	77	BeQdSdWDpC
the coast	73	GbPBRcpf
the code	77	BdSepF
the coff	77	pf
the computer	64	JbKbRhdCeCmC
the contract	77	HfjH
the corner	72	UBkcpg
the council	70	Tcpe
the customer	59	BBHCKbMcOBUCWEbncBkfnBpf
the damag	77	VkpD
the data	77	QfSfWDZBpF
the day	60	ACDBEcbfecpc
the deal	75	QfUDZdcdkgpD
the delivery	77	ECpg
the dentist	72	CdWBcBmbpd
the deposit	70	TFWdpk
the desk	66	afpd
the detail	66	SDTCWJfdnwpI
the diary	66	BeEBMegbmFpi
the differenc	77	BDGfXDkhodpG
the different	77	AsGEIBVBkbpE
the dog	59	lBpi
the door	58	IbXeYDabbbpg
the driv	73	Acpd
the eftpo	68	BcNdOdPBmepE
the email	72	ACBcNBecmbnGpe
the emergency	73	gdpd
the end	59	AfRBSBgbiBjcpe
the facebook	68	QeegpC
the fami	70	LcNcRFUcYBph
the fee	77	TfVE
the final	77	IfpC
the fine	73	AbFgHCMB
the first	52	ICNBfDiCjepl
the fish	77	pe
the floor	70	JbnBpg
the florist	75	LCPBmcpk
the flyer	75	KCNgnE
the free	57	AoFFVDfCpE
the front	56	TeaFjCpc
the gap	73	pl
the girl	64	EBGcRBaeeBhbkbpE
the good	77	FeKCcdpC
the googl	57	PCSEVcYDcBfbpi
the goos	77	pg
the guinea	77	FhpE
the gym	67	BfHFKcPcpc
the highway	75	pe
the holiday	75	bBiejfpB
the hour	66	EfVBYCpf
the hous	77	Adpe
the idea	73	LCUcYcaklfpJ
the info	75	NdWEnnpM
the internet	65	GdgglbpJ
the invoic	63	DeTGocpf
the job	64	BgUcaFhCmBpj
the kid	58	pi
the landlin	69	NDOCmDpg
the last	52	DoGbVcjcpO
the lead	75	BcCBfejkpK
the lesson	75	BeUihBpC
the light	75	pf
the line	75	FeLBUCcBgfob
the littl	72	OdYd
the login	67	QcSIph
the logo	70	IBQefCnEph
the long	75	AeHBfcicjC
the lot	63	BcKFOBQdUeecndpI
the machin	75	UCdCpg
the main	73	PdmbnepE
the market	75	RBeepe
the menu	75	IcKfLE
the messag	56	AcBDCBJcQBSbbbdckcpH
the middl	68	AcEbgbpe
the mine	75	QBpj
the missu	77	RjedpG
the mobil	73	NHOEpk
the moment	54	edpe
the money	69	AcDDFBTeVDpd
the month	66	TgVejD
the name	66	PEQCWhYBlCpl
the neighbour	77	pf
the next	61	fipC
the night	77	BcRBUe
the no	75	Xf
the number	58	GCXDZbbcnBpl
the nursery	77	NcacbedB
the odd	68	LCTCph
the offic	70	BBRdUdabbcpD
the old	53	LbMbOHWBYBpo
the older	69	ODpe
the one	47	RcUdpd
the onlin	67	DCGcKbOCQcUcXceggbmBpG
the only	64	LBOBcBpj
the other	52	DgGiYcZbbcpH
the owner	66	IbQCRkSCeC
the page	73	ScZCaBeclBpe
the paper	77	OenB
the paperwork	73	HCKBTfpc
the park	64	BdFC
the password	68	IDQbSbWBpg
the payment	77	HDTnpE
the phon	44	KBNEUBXdacbBhClBpn
the photo	65	HcIBQdSdpG
the physio	75	pi
the plac	61	PCQBRchDlepk
the plan	73	AHffnb
the point	72	BdMfUEYheCpE
the pool	72	EcKeNemcpG
the post	67	BBJgKBQBpn
the power	72	Vdge
the practic	77	RhSbaCmcpH
the pric	58	AEVjkC
the public	77	gDpe
the puppy	77	KBpg
the quiet	77	ACHeXBYjjB
the quot	75	CBGCeCpj
the receptionist	68	ahdB
the regular	70	AbUCYcecpf
the reminder	58	VbefgeocpF
the rep	62	IbUbbjdcedobpL
the rest	62	ECdcibpf
the review	58	ABQcWcYBnCpe
the right	70	Qcpi
the road	60	Ybpd
the robot	77	adbcdB
the roof	69	RbVcpd
the roster	73	aemfnC
the salon	70	BbGBNcXBbdlcpC
the same	47	Gfpd
the school	60	BCECMcOBaCjCph
the screen	77	IBObUBYeZhhB
the screenshot	77	nEpc
the second	66	AfRdTbVCpE
the servic	75	BekipC
the servo	77	aBpg
the setup	77	ABQbTfjbpE
the shed	75	pi
the shop	53	JBPBYbbcfbpd
the sign	60	KFNNpw
the site	73	BbIcKfYBpF
the social	69	BBKDQeehkbpC
the softwar	73	BFDdGdSdaBhbmcpF
the spot	75	RCTfidncpK
the staff	69	DfLBfihF
the start	72	HCabfChepc
the street	77	MdOCpf
the system	70	BCJBNdSdbfpc
the team	72	IcKcagpC
the tel	77	AcFdOfdBhCpB
the term	73	HbTDcgncpF
the text	57	BCCCKcNbOCQcbEpl
the thing	64	DbKcWbfBoBpg
the till	64	BfKdSBYbjDph
the time	60	CdEDJBgbph
the toilet	72	Efpc
the tool	67	BFEcecpg
the track	77	AkPBQdpD
the trad	77	DBaeld
the trial	55	AhQBVbpB
the trick	75	Fh
the truck	77	EBNFph
the van	66	NIpd
the vet	69	BcVfaemfpD
the voicemail	72	BCOCZBkBmBpl
the wait	77	EBKdfCjipD
the wall	66	pd
the way	58	DbIBMdNeUdXBoc
the websit	54	BbIdKEQdeckClCpg
the wed	75	Kcpf
the week	62	ADEcRbpd
the weekend	64	pi
the window	70	pg
the word	62	IHWcdhmb
the world	72	DdXCcc
the worst	70	Edof
the wrong	58	CeDcoBpB
the year	75	AhTc
the yellow	75	DBGeNepc
the young	64	OFYeabechBpe
their	43	CfDBNBOhSCUdWjadcCdBeBpG
their glass	77	OdUe
their messag	77	OeWcbepJ
their number	73	NEWj
their own	66	CBLeQEUCWBbemd
their pet	77	UBof
them	35	UcbdcbeB
them a	67	KdPjUCcb
them have	77	ObPd
them in	77	kepb
them on	77	Cepf
them or	69	UCaCbncfdBpD
them out	75	CCajcepB
them the	67	BbOCofpc
them thing	77	FdXfcBhdpF
them to	73	CiUbpB
them up	69	ZeaBpl
them we	77	BBOfohpE
them would	77	OBhdph
themselv	77	IfMebBkepB
then i	69	AdCdEBkBpe
then they	77	ph
then we	77	Pdpg
then what	64	ABGcabbdffpJ
ther anyth	70	FEGdcjpe
ther someon	70	KgPdQdZBdCeChbpd
thes	57	DdFdJBMBWebcpH
thes day	70	DbFBRBjCpf
thes thing	75	MCRddfhejeodpO
they	31	CcDcGfLbOfUdWBaBbfoC
they all	73	Gcpj
they alway	77	NhOD
they are	48	OfWcdb
they ask	75	WdcDdfpC
they book	73	OCTBUbmBpk
they can	63	GcLbdEph
they come	73	BcCiUcbcpF
they did	73	DhOcYegdlCpH
they do	60	CiOgUCabbDdBpJ
they get	65	Ldbf
they go	72	bCkdpl
they got	73	CcDgbC
they have	57	CeDCEBGdOBUEkdph
they just	65	CbDBGBNcbCcBph
they know	73	MdUcdf
they leav	72	MdOfcEpC
they like	73	OmhdpH
they need	73	OBRCUpaC
they pay	75	Bcpd
they rep	77	NdOdWBpE
they ring	65	McOeUCpd
they say	77	bcpf
they send	75	bigD
they stay	77	OBQldCpb
they text	77	NdOBbhoCpH
they want	77	CBUibBpB
they will	64	CgDbGBIBOdUCWBXBddhdpE
they would	66	DcOgUDccpB
they writ	75	OcbdcbpE
theyd	73	CgOoUBXepR
theyll	73	CgUBdmhdpJ
theyv	80	NeObUepG
thing	34	BcGBIcSBUbVckdpQ
thing and	67	BCDkGfJcPchcoCpD
thing are	69	ElFCIfMhVbjDkcpL
thing doe	77	BkWfpD
thing for	69	AbBdGcIBKd
thing in	73	BBWdiekdmd
thing is	63	EcObUeaccdmc
thing like	77	VedCkcoe
thing on	70	BeKBdenfpc
thing or	70	NbPdTBjckgldpG
thing that	64	XcacfcgBodpg
thing to	72	JcRdgBhenB
thing up	77	ICJBNlgbhc
thing we	73	BcKBcfhd
thing wher	77	FgKdcBhdpC
thing with	77	BdCBDgGBWdpF
think	44	ObabdciIph
think about	64	CBDcaCilpH
think i	67	CbEdMcOBacbCdchCiEpb
think of	72	KciEpm
think on	77	RCeFiwpO
think so	77	MCiGpn
think they	75	OBUCbbdf
think we	72	MhcciElb
third	65	DbEBScWdpf
third party	77	ScWembpH
thirty	55	GbVCpl
thirty year	73	MeOcecpG
this arvo	73	EeXBfd
this befor	68	DwjClBpN
this do	75	WCYjcdpB
this going	59	ACCdFbNBVfWbYeZCcBjC
this i	73	GfPdRBVBWdZepJ
this month	77	ACEnfcpH
this morn	68	DCEclBpe
this number	77	NFXClfpc
this sort	69	DeGdVdXBYbcbeChbkCpC
this stuff	66	DdGeJbRkVceDpG
this thing	77	CcJgVCachC
this up	72	EkGcJBPcSbZefCpE
this week	66	EqfDjdpH
this weekend	77	ZBiCpn
this year	67	ABDBjepl
thos	46	FdQcWcXeddnBpJ
thos messag	77	QeXfbDdb
thos thing	77	XdZf
though	59	FcRbXdcbdckepB
though like	77	dfkc
thought	63	cgiQpr
thre	42	eCpi
thre day	70	BfEBMebdidpI
thre hundr	69	FdVHYcpg
thre month	75	OBpg
thre peopl	75	EdGbadkepF
thre week	64	ACDbHcbbgeicpH
thre year	73	DEph
through it	75	PeRbhgkdpE
through that	77	OjUcibpI
through the	54	BiEbKBXdYCfcmbpF
through to	75	EdRBmdnipI
throw	75	GjLcVdYBpG
thumb	77	DBal
thursday	59	pn
tick	65	CeIdJcMlTceBpF
ticket	73	EBVCgkpd
tidy up	75	KboBpg
tied	77	HiXBpC
tight	77	MBTeVeacpE
till	47	BCjk
till after	77	EBfbie
till march	77	MdfcjcpD
tim	77	EncCpH
time	38	EhJcVBgbpd
time and	68	pk
time do	72	EDJdfClBpj
time doe	75	EBJfgd
time for	73	ElhCpI
time i	66	DBEcZeocpc
time it	75	DeIBZDgc
time of	75	ECpe
time to	70	EcFBfcgchepF
timer	68	VBZcacpi
tiny	75	AeMBXflepH
tip	69	DCEBcclcpf
to add	70	RBUeXd
to answer	69	GdJdNCUcVcafbFdBeCgciBoCpb
to anyon	75	FBQbScWepF
to anyth	68	HfIDQdRcSbWbidjEpE
to approv	73	IeJcpC
to ask	62	OdWCabckmbpE
to book	70	CfOckcpF
to buy	77	FcJcNgpc
to catch	77	FGRcpf
to chang	68	DBMcNfYchcpE
to chas	77	JcMdTBcBlc
to check	66	IBJhRbZCbdpC
to chew	77	hcihpE
to come	66	CcEEcBldpe
to commit	77	HdJCRbiejCpD
to cost	77	ABViYB
to do	51	ABJfNCQBVBaecdpE
to everyon	75	BCDgcEhdoDpd
to find	70	Yejbpb
to finish	77	EfHcUdjbpI
to fix	70	MDgehcpf
to give	63	FBJDXCfeiekclCpf
to go	61	NdPcUCVbXCifpc
to hand	73	QDSdTcUc
to hear	62	OBPdRcUgZcpF
to her	77	RfUBaCbdedpE
to him	75	GcbCihpE
to keep	62	AiCDJgNDQeUbVBWDZB
to know	57	AbIbQbRBXcZbfchBiBpF
to learn	75	JehcpB
to leav	75	HnIBJdQcpF
to log	70	hepC
to make	67	HcJgLgNcScUBXCYBpG
to me	53	cbnipB
to move	77	RBXfYbpc
to my	57	BcRlbfdcgbiCmDnBpH
to one	73	aj
to pay	70	FBHDJENBRBTCVr
to peopl	65	BBLeUfYccBgc
to put	66	eclBpg
to rep	73	JBOdUCbFceednf
to replac	77	VBadpc
to ring	68	GdMBNeOcUd
to run	61	ABJbPBRbVkjCkEpc
to say	62	GgHBIdUbVbWCXbabidpD
to see	57	IbRdWbXceBjCkDncpg
to send	65	JBObcdfbnJpj
to set	61	BCEbHBNbfhgChepE
to show	65	JBNcXDYchenbpb
to sign	63	AcIeJCSdlcpD
to sit	65	EBJbbdpD
to someon	67	CcFbPdQcUcZdbBeBmCohpF
to sound	70	CDLbdgoepc
to speak	69	LHOcUdkfmC
to start	63	CBFBTBWcfChbjBph
to stop	66	CiDBKbQBScUbWbXBYbgCmc
to stuff	77	IjNecdhCoC
to swap	77	ef
to take	63	EbHDJcKbifjkpI
to talk	65	RlUceBlBmDpC
to tell	64	DcHcJCNeWccbpC
to text	72	RBWdbBpi
to them	64	OeaBbgpe
to think	69	ABCbRhibpE
to try	75	Icpe
to us	66	ObQbYCZcdcgblfpH
to use	68	DdOBPDQcgbhhnB
to wait	77	EBjjpE
to when	77	AcCebdhB
to work	69	DEXCecjdmcpi
to writ	72	GdJhLbbDdBpb
to you	58	EBQcTdVEbBic
to your	66	nBpk
today	51	EkJCTdfOjbpd
together	67	KiQBRdVcmdncpK
told	62	DeFdIdPBbdgBpH
told me	72	DBFfRbSeZbpF
tomorrow	66	WddBfFicjcpe
tone	80	dbpg
tonight	59	EbRcnIpe
too good	73	FgXcdBpI
took	57	DfeBgcpd
took me	75	Df
took the	73	DDQeeCpd
tool	64	BgGbJcRCYBjB
tooth	75	MgOhcceE
top	60	XbYgedkbmbpC
touch	57	QcRdUbZBhdpG
touch anyth	77	IkRBpB
touch it	70	IGJdQdReednC
tourist	72	LMYceBpm
towel	80	fCpi
town	56	EcMbNbPBYelDph
track	67	AgPiXEZCpd
trad	62	LBMCPdVBXfYcac
trader	75	Vdpb
tradi	77	KCccpf
traffic	70	XCYdpg
trailer	73	Kdpd
train	62	JfaCdbfbgCncpc
translat	77	Xe
translation	80	KeLeoCpD
travel	66	UeYcmb
tray	77	pf
tree	77	LBpj
trial	52	AfFBbBjBkcpg
trial finish	75	AgWejBpC
trial is	77	AgVD
trick	72	FecBodpC
tricky	75	bgdegBhC
tried it	72	DfPehElbpG
tripl	80	EBpj
troubl	72	DcgFnf
truck	66	EgKcND
true	66	Fecc
trust	64	DcOcRFTcWcaCpg
trust me	77	Wepc
try	56	AbEeIbPcodpC
try the	75	Pepc
try to	67	FBacgdkcodpC
tuesday	56	DBRbiCjBpe
tuesday are	77	Ydfe
turn	51	ABBcIcTBpi
turn into	70	AGFeYcadcdpb
turn up	64	BBWdXBcBodpC
turnaround	75	fCgfji
turnaround on	77	fBgfpc
tutor	69	VdXelemepG
tweak	75	IbJfgD
twelv	61	ABECHhVBpl
twelv month	75	FCGgHipC
twenty	58	EBNcYbaCpk
twenty two	77	CBpg
twic	60	ABCbhbmBpj
two	38	VBpp
two and	75	ee
two hundr	70	VHebpf
two of	65	CbMcYBaCeBpi
two peopl	69	Edof
two year	68	BeDDHgcbpF
typ	72	ADFBJeZzddkCpQ
type	58	JcLbOfQBShYccbhcmB
type in	75	JdLeYb
type it	73	Sghbpc
typed	80	UBYedhngpJ
typical	80	pj
tyre	69	Vcodpf
um can	69	IddehcpE
um how	72	CgPdTcVcbB
um i	62	CbUfWbhdigpM
um my	77	ChNeUcpH
um say	77	HBQbggohpG
um we	72	DepD
um would	77	IcJcNbafhBpB
under	53	CbEbHBQfVbYbpi
under a	66	QBVcbfgBkcpE
under the	68	QBYbbCph
understand	72	Qdheod
uni	68	IBRBegpi
unless	65	IgRBndpd
unless you	77	pf
unpaid	80	SBTCph
until	61	RcYBjj
until i	77	EDHbIdTeXCjcpF
until the	77	DdRejB
until you	75	IFpf
up a	70	NdYegdielBnbpJ
up after	77	BgbcgBnC
up and	54	FcQCjfpC
up as	77	NdYDZCpj
up at	63	CbEcJCTcUdYbccpF
up befor	77	AeDCYcfdjBpD
up every	77	AfLCVCZhpD
up first	77	YpkbpD
up for	58	ABBdHfKbRbUcVEgblbpO
up from	75	AiEdpF
up i	72	RBobpf
up if	73	CCQcVbWfYCcBnepd
up in	58	ABHdXfhbkcnB
up my	72	FdIiSBcBhcidpE
up on	56	AbGBKBPcSbZfbBhbicpD
up or	70	JbKcOcYefejD
up so	70	BcEbpf
up that	75	Oble
up the	56	KcRbTcUbbbgBjBpE
up this	77	QfVepE
up what	77	AdBCIeoBpe
up with	60	GCRbWbXbYCZcbchBlcme
updat	62	BdIcJDKdjdmdpM
updat and	77	JDglhdmB
upfront	80	TQVckbpk
ups	72	HDKBUcYkedfBgdpB
upset	73	CbaEcdecobpD
us	34	DcFBGBMfWBYibbcclinbpW
us a	64	DdMBNdYbccnb
us and	68	DBMDUBYbZClcpj
us at	75	EfNfUcbfpJ
us becaus	77	UjdcpC
us do	67	EBKcObfehciC
us for	73	Hdcf
us get	77	bkcCpd
us in	75	RejdlemdpG
us not	72	MBNCpm
us off	73	DcFBYCchldpC
us on	68	MBYdldmepd
us that	77	KBXBZClgpd
us the	69	BcVdlBne
us to	77	XfYbgepC
us up	77	DCebfeld
use	46	BeGdPcTcaBhemdnBpE
use a	68	BiGhMDTcWBeBhBpK
use it	62	DbPbWBaChhpc
use the	66	BCNcOeXchB
used	59	BdGBPeYd
used to	62	BCPCYcpk
useless	80	DcOepD
using	62	BcMcNjPkQChbkClBpN
using it	68	NCPkpE
usual	53	ACjBpr
vaccination	73	BiLBpd
valentin	80	EFpi
valu	75	di
van	57	NBpi
vanish	70	DBNdOCQhbemB
version	68	EbGcNBPdVCkgpD
very	59	GbWchbpe
vet	57	DBOCPdRhmcpE
vet nurs	73	afeghb
video	64	JcnEpj
video of	77	KinBpC
vietnames	77	Lepd
virtual	77	LBaeefkepD
visit	64	CbFDKCVEjClhpj
voic	60	UeZeaCcbpf
voicemail	64	OebBjBkcpk
vote	80	RmpE
wage	72	AdZdad
wait	52	EjFdRBpD
wait for	69	EDFlIbRETBgdjCoB
wait till	75	ECTffhghjDpH
wake	70	CdHcJBRBbe
wake up	73	CCRBbepc
walk	53	IBKBQcWbYbfclDpf
walk away	77	HcQhpE
walk in	64	FeMciclIpC
walk ins	67	HBfBph
wall	64	BBMbabmBpj
want	32	GBHbIcKcUcpE
want a	56	HBKcTBlbpg
want another	75	CBECJiNcPBmcpB
want it	61	KBaddffeocpC
want me	70	fBnCpq
want more	75	YBaCcbpg
want my	69	FbSCUCWbaebcfcpC
want some	77	CBNdWdchddhDpC
want that	72	KDSBZcdefh
want the	58	HDIgQbRbScVdYbaBcBdBeBncpG
want to	40	CgHgUcWCaBbCiboBpK
want you	77	KclCpi
warm	77	di
warn	80	AdgfjBpC
was not	73	DdFfUcgbpB
wash	65	NCPcVbXdph
wast	77	DkVHXfpI
watch	59	VdWBnCpd
watch the	72	lBnGpg
water	62	ps
way they	77	CcMeNdOCpB
way to	69	LcSbVBYhcfmdpE
we	21	DcGBKcMgVBecnCpC
we already	68	BdEbGbmbpC
we are	39	DBKBMdVcYceBpI
we ask	77	BBTBcgedpb
we book	77	EBfdpc
we can	56	IBbBcBocpi
we chang	77	DDIBmfpb
we could	66	ECIcffpl
we did	67	DiYclD
we do	45	DBMbcBhBjBpj
we get	55	EBgd
we go	66	DCMCQcVcZdfdjBpf
we going	77	VBYopb
we got	60	BdDfpE
we had	48	BBDj
we have	40	BfEEMbebpD
we just	64	MCNbZClbph
we keep	73	CfHDIdcBpb
we like	77	EBMeUeabpF
we look	73	ADVCWdfcji
we lost	72	MBpl
we need	64	KwTBeBfcibpK
we on	77	QBZigchdpC
we only	73	cdpd
we open	64	DCgbjcpg
we paid	75	DkVHYBeB
we pay	66	AbBhMBTdVEefpG
we run	75	Ucpd
we sell	77	QdWCpe
we send	73	nCph
we start	70	NcTBjdpf
we stop	75	IeQDVBWcgCpb
we take	70	BBJdTBVBWbjCpe
we talk	56	CbVddClC
we tried	63	KDjBpj
we use	62	BgDBTBefhDmipH
we want	65	CBHdKwMcQCUCYbcceCfbjCpN
we went	77	pf
we were	66	KdYepB
we will	63	DBNBnFpt
we would	61	ICMBQbRbVCaclepf
wear	77	Chod
web	65	BCKbetpG
websit	46	GbIBKhQdecpM
websit and	77	BBDiGdeB
websit as	77	GeKeScpH
websit form	77	KDmepd
websit or	77	ICKDNekdlepb
wed	59	EbUcobpf
wednesday	60	hBiBpt
week	37	EffEgbjEpe
week and	64	OdgfpC
week i	69	pj
week if	77	HffBpb
week is	75	AcJDVDhd
week it	77	EeVB
week so	70	EbFeRc
week that	75	GdpC
week to	69	JeedgcicpC
weekend	52	RBbCfciHpv
weigh	72	GbRBiBpf
weird	65	BCCBNfZBbDdlmcodpb
welcom	75	CfDb
well or	77	KDVdZBkepg
went	55	ABCbDdGeUceCgc
went to	73	eDpl
went up	77	Ve
were	49	DcMhOBlgpP
were all	77	DhbdmipJ
were not	73	McOBcklbpG
were we	77	MClCpm
were you	73	MBPdlspK
wet	75	pe
weve	66	BgIdYbcBeljBpO
weve been	77	BeMBYdedlbpI
weve got	73	BdMdehpL
what	22	AeTBVeXbfckhpS
what a	68	ECachcpi
what about	58	AeGFKeLfObUDWbXCaCcbgcpL
what am	65	HDJfgbhBkbpc
what are	57	AhGCVbZgpE
what come	75	LcQdpd
what did	70	PckClEph
what do	48	FcHDIBJdKETCVdXBZBfcoCpC
what doe	61	AeJCNCVeaBdbeDkimBpb
what exact	70	KCSbVCWdkspK
what get	77	IpRESeYdiGkBpI
what happen	48	AfTbVBfegCpD
what have	72	GcJBQcWeZgfcnbpN
what i	56	DcIBXbZhhcpe
what if	44	HbIfMBUBVCXdceggkBorpY
what is	35	FeHcJcfdkepT
what it	62	IBMbRDhbkhmcnCpc
what kind	77	Xfkb
what made	75	lhpC
what make	69	GeUjkBodpK
what my	77	BEGeIeahkBpB
what peopl	73	Zdcj
what sort	66	DBPjXbkclBpH
what the	66	ACBcOdReVdXCiCnd
what then	70	AcFBXiYBbccdgdkBpJ
what they	64	FcOCRcUfXbacbdpB
what time	73	EEpp
what to	77	YBZekcpf
what was	68	VBldpi
what we	64	BeMBWBZmjDmd
what would	57	FDGcIBRBSCTCVbaCfCjBkklBpz
what you	59	FBGBJBVBkglCngpE
whatever	60	IdNcWfmcnbpC
whatever the	77	ICWfdBmc
whatever you	73	IeNfnbpH
when	33	AdJbTcVBZBfcgcjhnB
when a	69	IBWBbfddgBkBoCpi
when do	72	ABTkpL
when doe	70	HfTgeBfBpH
when i	56	YCZdgdjCmbph
when is	70	ECPBTefBjgkd
when it	54	EdbDdcod
when its	72	AfEBdeggjB
when she	77	RbakgCpE
when someon	66	HCNcOBUfVBYBcbeCkcoDpk
when the	52	AiEfMbQdjFkBpH
when they	57	OCTBYcbegBjCpd
when were	77	bhedpG
when would	64	JbXCbBfejvkBpM
when you	55	QbZBbDfCgCjDoDpx
whenever	63	HknBph
wher	44	FdbceBfchblbpI
wher did	75	SCpe
wher do	58	GcHBQDVbWcYBbdfehBlBnBpH
wher doe	62	BBQbScWhYbZfbCeDkbpE
wher is	70	FoQcVDpE
wher we	77	MdYepB
wher would	77	EiSElfpc
wher you	68	FBHeQfScUcbchcldmbpJ
whether	75	ADYcjdkd
which	53	LcPebcmc
which is	72	mBpg
which one	70	LeNdackepF
whil	51	ECJbKdYBZfbbfcgbjdkBmB
whil i	65	Zcgbpe
whil we	69	KCUCZmbbjd
whing	80	CeZdcgpK
whit	70	nfpe
whiteboard	72	Bh
who	33	PfQdWbbdgelbpP
who answer	77	UfaBbkeCpF
who can	72	KcdChdpf
who come	72	CdObeh
who did	70	DdNBedlFpi
who do	62	IDJBObPBQCXBfbgllbpG
who doe	62	JePBWBXBbDenkCmCpc
who else	66	KCQDScWdZgeB
who get	73	FdOdQCWb
who has	70	BcIfJbPBQiSCWFaBpc
who have	68	CBDcKBMbOePecegBpD
who is	47	OBPgWBbeeClbpc
who keep	77	HebfgepH
who look	73	WGgcph
who never	75	CdLBWfcd
who own	70	QoRBScWebBpN
who pick	73	QCbggchepD
who was	77	DFPBlepi
who would	72	KeQBRdSgYcaBhBpE
whoever	67	SdWdbbec
whol lot	73	JeKcScTCVh
whol thing	66	JbNCUcdcgehbpe
wholesaler	80	GfLBpd
whos	73	BDCeKBOcQoSBadpN
why	47	FpGmVEZblnpX
why are	75	GGVcYeZFlrpL
why is	77	FgVHYdlEpB
why not	77	FHGzMDYCeElCpE
why would	62	CdFeKBMcYclcpE
why you	77	FHGkVclEpF
wifi	77	KcfBhepd
will	27	CeHCIcMCNbSCTcUCXfYgdbiclBmcpO
will ask	69	IBQgVbaBpe
will be	55	CBEBYCafpj
will bring	75	YBpe
will call	77	UCpf
will check	77	ICfdpc
will come	72	icncpI
will customer	75	CCNgbDdlpF
will do	64	CBMdXBpk
will get	64	WBacicpF
will give	73	CBSCXBhgpf
will have	58	IBJBVbiinbpC
will i	60	IeJhQCaBfDjdpG
will it	49	CbJBYfbBdjhBmgpH
will just	73	CcUdhc
will keep	72	ECpl
will leav	75	HBTBiCpi
will look	75	nkpG
will my	72	JkNhYcabbdeChDpK
will need	68	RbTgXBicpC
will not	46	GBJBMCOdSbVBXEYCceebhciBnepB
will peopl	77	CBMBNbXCYcacdmpJ
will pop	73	IBnCpj
will say	77	XCaboBpk
will see	72	UCeBie
will send	66	lCnFpf
will still	75	GcgBpg
will talk	77	PcXepC
will the	68	AbIcLbNbYgdbmgpN
will think	75	CdadcciD
will this	72	XBYjcgjBpF
will want	75	ReSCTgUBWcZfeBpD
will we	77	ACHJXBYffBjrpE
will work	72	XsdChCiepF
will writ	72	IBbfpd
will you	58	IuQeScTdWccBgbhCnDpO
win	77	RdVBYe
wind	75	Mhpc
window	66	KeNBmdpb
wine	77	EfedpD
winter	59	HbMbXcgCpg
wise	66	McNfVjjckCpD
with	28	XBYCZBme
with a	49	BfGdMbOCUBhCmCpB
with all	75	BcFFWecfeBkclCpC
with an	75	FdWCnc
with computer	77	KCgdhlpC
with googl	77	GdXBYCcekCme
with it	59	XbbdhBigjBmbndpH
with me	62	FdGBIbQiabicpF
with my	63	LBPBRlWeXBZddbmdpI
with one	72	BBGcOcbBdBhBmbpf
with our	64	BCQBRCdceBmn
with someon	75	BCGiee
with that	65	HdKbNeOCUcbbedpC
with the	43	RbYbmbndobpc
with them	70	CcDBKcOBQdUfbepH
with this	65	DfNCObQBSdYeadcCkeldpH
with two	77	Nbhgmb
with us	70	AcJdebpe
with what	73	Zcmh
with you	57	NbPdQEXcpe
within	77	ACbBhejdpB
without	50	IiKDMgOdRhSfXDcBpI
without a	75	MCOiacldpG
without ask	72	IhRcpD
without it	77	IBMmSdpH
without me	73	ImJdMCRB
woman	75	ecpf
won	77	LCUeVBpg
wonder	75	WBlbpi
word	50	IFLdQBZddbhC
word of	66	MdXbpE
work	38	McXgYBdBjbkcpG
work and	77	DdFd
work come	77	Mi
work for	61	FdMCOcXgpD
work in	75	QbRBXeec
work is	75	JgTb
work it	77	DeGBXCgcifpD
work out	70	AcHcOdXFph
work with	62	BCNCXHYbhBlcml
worker	80	pe
workshop	73	FBKdVdhdpD
world	66	DePbeBmc
worri	63	IeVfafddhbpM
worri about	72	SDViWdabhBpB
worry is	77	QebccepG
worst	67	DciBoepc
worth	64	DcFCMejc
worth it	77	MdYgjBpF
would	28	NbObRcScVcacdciBkcpR
would a	69	ABPBVfWbYBcckF
would be	51	hbpj
would do	66	GcKgMcRBSBkCpi
would feel	70	CDPjUdZeacdBeciBnepK
would get	68	IdYcdBph
would i	53	AbFEGfJeMbNbTBabbBdBfBhCjdkclBpE
would it	56	JDSBVeXbYdZBfCjhmdpB
would like	67	GBIcKcPgQcUCihpL
would need	67	JCMBRhUCWdaBlbpC
would never	73	DgYdhbobpE
would not	58	GbOhRCSbhcpB
would say	66	HBIBUDpl
would start	77	pi
would that	73	ACObTbVfackBpH
would the	63	LcNdSdfdhembpH
would think	77	NcSBiCpg
would this	73	EdWcXfYcaceBgdmCpI
would use	77	BBGCOeRdmB
would want	60	IhLbQdRcSBUEXbcbebiCpH
would we	77	NdYDcdjhlepF
would you	48	FbGCKhMBScVCYBbbpg
wrap	75	Kfpg
writ	45	EcGbMCZbbbcfdcncpE
writ back	68	LcbkcBocpE
writ down	73	ne
writ in	77	df
writ it	67	LBOiSdnD
writ that	77	HdQcWdnHpd
writ the	63	GbKdLBbBdfeckCpC
writ them	77	cmdcpF
writ up	75	CBEBcdne
written	60	HCRBSBWBZckBnp
wrong	50	WCdBgckBpi
wrot	73	Qeccde
yarn	77	ReUc
yeah go	77	fk
yeah i	64	DcECGBHbVBnBpj
yeah let	75	ph
yeah my	75	VBeDpm
yeah no	75	MepD
yeah we	69	BBDfYCph
year ago	70	DKKbWdpe
year and	60	DcMbNBObpH
year in	72	TdjBpc
year with	75	DCWdph
yell	77	ZBgepf
yellow	73	GeNepf
yep i	77	YCiBpl
yes	51	ECRfiipc
yes i	77	SCpe
yes to	70	ACRDbcickeofpC
yesterday	67	Fcjcph
yet	64	MbObRCXBcBiypS
you	14	FhMBNBPcbBkBlfph
you a	58	pe
you actual	66	GgPcZGgdkfpC
you after	77	PdVfWCfhpG
you and	73	Hblepc
you answer	75	bbpg
you any	77	DdGePCWdXBpE
you anyth	72	KBObVBfj
you are	42	FfGdkblCpE
you ask	68	IgQBSdWBcflCpD
you be	66	FCGdICQdXibcdgfdjBkbnBpL
you been	69	GdjE
you book	73	KBbcfcpf
you build	77	KtNEpI
you can	49	AbHCKcRBSDdcpi
you chang	68	IoKeNBSCTdXCpE
you charg	66	FDTCVfZDfB
you clos	75	QcgBpf
you come	63	AcEsKCRbTBfElcpN
you could	64	KcPCQBaBfBpl
you delet	77	ICKBSCWDcj
you different	77	GhUBgdkBpF
you do	43	KtfCkclBnBpP
you doing	70	GgZDaBkclf
you done	75	PjXdpJ
you email	66	KETdnhpB
you ever	66	IfKCSfWB
you find	67	YF
you flick	75	AdKBnEpg
you for	75	JdQcTCVkpF
you get	48	CBFcLCNBSCfbpk
you go	61	FBIBVdWblEpd
you going	62	FBIgJbNcScZDaCkc
you got	48	AdEDXcZbnfpd
you guarant	75	XfYcjBpH
you guy	77	cf
you hang	75	QgScWjZBpG
you hate	77	IDpj
you hear	70	KBWbZElcpd
you help	69	KpPdYBkcpL
you in	66	EdFbGBPbSfVdpE
you just	56	FcJbKblhnipX
you keep	59	IcQDSBWcZfkcpE
you know	53	GcKcOeSBidldpP
you leav	70	HCIdZdifnbpK
you like	64	QCkcpk
you look	68	KcPeQdVcWbeCnCpH
you make	64	EbFeKmSBXCYfdclBpL
you mean	77	kHpk
you miss	68	pk
you my	73	SeWciClC
you need	51	HcJdKEMDSgfilBmcpJ
you not	75	GcIcKDbCiBpm
you on	62	FeZCpf
you only	70	AFcCpj
you open	75	pg
you or	62	IcPBQdTdbCdcfckBlCpH
you pay	77	FBHbVBpg
you pick	70	Fcpg
you post	72	IdKDpe
you put	65	KeQbZbfBnjpI
you read	75	ScWdZebbnEpJ
you reckon	59	GBKDjCmbpl
you record	73	FDZkfCpB
you rep	77	IebFcbnc
you ring	75	AcdefcgB
you run	73	KcSdTDkcmBpf
you said	77	DCTepd
you say	62	ICKBXbYcabkBlCpk
you sell	73	FcKcQcSBWhkD
you send	50	KERbSBfCnbpp
you set	62	BBJdKgNBPhQdfFgBkdpL
you show	70	PCXBgchbkfpd
you shut	77	pg
you sit	77	GdJdVepF
you start	72	ECKDfzjGnBpH
you stay	69	IONCQDRBSBZBpm
you stop	72	CeHCcfoepH
you switch	77	QdZjfCpD
you take	61	JBQgTcWCiBjCnEph
you tell	69	ACIcQBVhoBpe
you text	77	KBkenBpf
you the	58	KbPBScpg
you think	73	KCUcYeiElbpc
you this	73	PBllpE
you to	60	PClw
you today	77	ECienBpb
you touch	72	IdKfNbQeWcpG
you tried	75	DEKBPBXBYBldpm
you up	67	GcHbPcTeZCldpB
you wait	77	EBTepE
you want	50	ICKDTbUCecfdpg
you watch	72	lcnG
you will	55	CBIiQBdBgBibjBnCpf
you work	69	PiWdpI
you would	52	GCICKbOBSgaBgcpi
you writ	70	LDVBcdnipD
youd	72	KeOdSdUcXdpM
youll	80	DbIdfhpH
young	60	OdPcYdachB
young blok	75	eEpm
young fella	75	af
young one	70	UcYCpe
your	30	GdKCNBQFYBfBlBpw
your best	73	GfNCXBpc
your book	68	PfjCmCpb
your business	68	PBQh
your client	77	UBWBXkpD
your customer	68	WDph
your end	70	KeSgWdZCfepN
your first	75	PjpE
your googl	68	PBQCSCYBncph
your hour	73	IBpd
your messag	77	pd
your mum	77	ZCph
your name	75	PFQClCpk
your own	69	HdIbQEWegBlCpd
your partner	75	RCph
your phon	55	EbNCQbWbZnpQ
your pric	75	VCpe
your review	77	lBpe
your staff	70	EBSdWcaChClBpe
your system	77	LbNcQCWdgemDpC
your thing	77	KcLeWcmcpE
your time	72	EEQBpb
yourself	62	TBUbpm
youv	66	IcJCPpScXBfchBjCkclgpL`;
