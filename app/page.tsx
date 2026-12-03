import {FileText,BriefcaseBusiness,Wallet,Check,CircleCheck,ArrowRight,ArrowLeft,ArrowUp,ClipboardList,Flag,Send,MapPin,MessagesSquare,PackageCheck} from 'lucide-react';
import {HeroFilm} from '@/components/hero-film';
import {Brand} from '@/components/brand';
import {NuurScripts} from '@/components/nuur-scripts';
import {redirect} from 'next/navigation';
export default async function Landing({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const p=await searchParams;if(typeof p.join==='string')redirect('/workspace?join='+encodeURIComponent(p.join));if(p.authError)redirect('/workspace?authError=Sign-in%20could%20not%20be%20completed');
 return <div className="nuur-page bg-gray">
 {['bootstrap.min.css','swiper-bundle.min.css','theme.min.css','landing.css'].map(file=><link key={file} rel="stylesheet" href={'/nuur/'+file}/>)}
<div className="header nav-left">
			<div className="container-fluid px-xxl-5">
				
				<div className="header-logo">
					<a className="site-brand" href="/" aria-label="Kontract by Chaise home"><Brand/></a>
				</div>
				
				<div className="header-menu nav-link-hover-line">
					<ul className="nav">
						<li className="nav-item">
							<a className="nav-link" href="#home">Home</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="#about">About</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="#how">How it works</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="#support">Project support</a>
						</li>
						<li className="nav-item">
							<a className="nav-link" href="/business">For businesses</a>
						</li>
					</ul>
				</div>
				
				<div className="header-extra ms-4">
					<div className="d-flex align-items-center">
						<ul className="list-inline-lg">
							<li>
								<a aria-label="Create Contract" href="/workspace?create=1"><i aria-hidden="true"><FileText size="1em"/></i></a>
							</li>
							<li>
								<a aria-label="Explore Kontract for Business" href="/business"><i aria-hidden="true"><BriefcaseBusiness size="1em"/></i></a>
							</li>
							<li>
								<a aria-label="Check a voucher" href="/vouchers"><i aria-hidden="true"><Wallet size="1em"/></i></a>
							</li>
						</ul>
						<a className="button button-sm button-dark button-rounded button-hover-slide ms-3 ms-lg-4" href="/workspace?login=1"><span data-text="Sign in">Sign in</span></a>
					</div>
				</div>
				
				<button className="mobile-menu-toggle" aria-label="Toggle navigation">
					<span></span>
				</button>
			</div>
		</div>

		<main>

			<div className="px-3 px-md-4 px-xxl-5">
				<div className="bg-image parallax border-radius-2" id="home"><HeroFilm/>
					<div className="bg-gradient-2 bg-opacity-20">
						<div className="section-spacing-xl bg-black-40">
							<div className="container text-center py-lg-4">
								<div className="row g-4">
									<div className="col-12 col-lg-10 offset-lg-1 col-xl-8 offset-xl-2">
										<h1 className="display-2 fw-normal">Your craft.<br/>A clear agreement.</h1>
										<ul className="list-inline-2xl mt-4">
											<li>
												<a className="button button-lg button-rounded button-gradient-2 button-hover-slide" href="/workspace?create=1"><span data-text="Create Contract">Create Contract</span></a>
											</li>
											<li>
												<a className="link-hover-line font-family-secondary ms-lg-2" href="/workspace?review=1">Join Contract</a>
											</li>
										</ul>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div className="py-5">
				<div className="container">
					<div className="swiper clients-slider-6">
						<div className="swiper-wrapper">
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="#how">Agreements</a>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="#how">Milestones</a>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="#how">Workspaces</a>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="/business">Projects</a>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="/business">Freelancers</a>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="client-box">
									<a className="capability" href="/business">Businesses</a>
								</div>
							</div>
							
						</div>
					</div>
				</div>
			</div>

			<div className="container">
				<hr className="hr-diagonal"/>
			</div>

			<div className="section-spacing" id="about">
				<div className="container">
					<div className="row g-4 g-lg-5">
						<div className="col-12 col-lg-5 order-lg-2">
							<div className="img-overlap">
								<div className="img-1">
									<img loading="lazy" decoding="async" src="/nuur/media/designer.webp" alt="A designer sketching beside patterned fabric" data-bottom-top="transform: translateY(10px)" data-top-bottom="transform: translateY(-50px)"/>
								</div>
								<div className="img-2">
									<img loading="lazy" decoding="async" src="/nuur/media/carpenter.webp" alt="A carpenter assembling a cabinet" data-bottom-top="transform: translateY(-10px)" data-top-bottom="transform: translateY(60px)"/>
								</div>
							</div>
						</div>
						<div className="col-12 col-lg-7 order-lg-1">
							<h2 className="display-5 fw-medium mb-3">Agree on the work. <span className="text-highlight-gradient-2">Then get to work.</span></h2>
							<p>Bring a client you already work with, or find someone new. Keep the agreement, messages, and final files together so both sides know what happens next.</p>
							<div className="d-flex align-items-center mt-4 mt-xl-5" data-cue="slideInRight">
								<ul className="avatar-group">
									<li>
										<span className="role-icon"><i aria-hidden="true"><BriefcaseBusiness size="1em"/></i></span>
									</li>
									<li>
										<span className="role-icon"><i aria-hidden="true"><FileText size="1em"/></i></span>
									</li>
									<li>
										<span className="role-icon"><i aria-hidden="true"><Check size="1em"/></i></span>
									</li>
								</ul>
								<div className="d-inline-block ps-3">
									<p>One shared workspace<br/>from brief to delivery</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div className="section-spacing pt-0">
				<div className="swiper sliding-boxes">
					<div className="swiper-wrapper">
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><ClipboardList size="1em"/></i></div><h4 className="mb-2">Agree on scope</h4><p>Write down what’s included before work starts.</p>
							</div>
						</div>
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><Flag size="1em"/></i></div><h4 className="mb-2">Set a budget</h4><p>Give each milestone a price and a due date.</p>
							</div>
						</div>
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><Send size="1em"/></i></div><h4 className="mb-2">Invite a client</h4><p>Send one link to review the proposed terms.</p>
							</div>
						</div>
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><MapPin size="1em"/></i></div><h4 className="mb-2">Plan site work</h4><p>Include a workspace or travel allowance in the brief.</p>
							</div>
						</div>
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><MessagesSquare size="1em"/></i></div><h4 className="mb-2">Share progress</h4><p>Keep decisions and project messages together.</p>
							</div>
						</div>
						
						<div className="swiper-slide">
							<div className="bg-white border-radius p-4 p-lg-5">
								<div className="mb-3"><i className="text-success" aria-hidden="true"><PackageCheck size="1em"/></i></div><h4 className="mb-2">Deliver the files</h4><p>Submit your work for review against the agreement.</p>
							</div>
						</div>
						
					</div>
				</div>
			</div>

			<div className="section-spacing pt-0">
				<div className="container icon-2xl" id="support">
					
					<hr className="hr-diagonal"/>
					<div className="py-4" data-cue="fadeIn">
						<div className="row align-items-center g-1">
							<div className="col-12 col-lg-2">
								<h2 className="display-4 font-family-poppins fw-bold stroke-text">01</h2>
							</div>
							<div className="col-12 col-lg-8">
								<h3 className="display-6 fw-medium">Contract agreements</h3>
								<ul className="list-inline-dot">
									<li>Scope</li>
									<li>Deliverables</li>
									<li>Timeline</li>
								</ul>
							</div>
							<div className="col-12 col-lg-2 text-lg-end">
								<a className="d-inline-block mt-3 mt-lg-0" aria-label="Contract agreements" href="/workspace?create=1">
									<i aria-hidden="true"><ArrowRight size="1em"/></i>
								</a>
							</div>
						</div>
					</div>
					
					<hr className="hr-diagonal"/>
					<div className="py-4" data-cue="fadeIn">
						<div className="row align-items-center g-1">
							<div className="col-12 col-lg-2">
								<h2 className="display-4 font-family-poppins fw-bold stroke-text">02</h2>
							</div>
							<div className="col-12 col-lg-8">
								<h3 className="display-6 fw-medium">Milestone payments</h3>
								<ul className="list-inline-dot">
									<li>Budget</li>
									<li>Funding</li>
									<li>Review</li>
								</ul>
							</div>
							<div className="col-12 col-lg-2 text-lg-end">
								<a className="d-inline-block mt-3 mt-lg-0" aria-label="Milestone payments" href="#how">
									<i aria-hidden="true"><ArrowRight size="1em"/></i>
								</a>
							</div>
						</div>
					</div>
					
					<hr className="hr-diagonal"/>
					<div className="py-4" data-cue="fadeIn">
						<div className="row align-items-center g-1">
							<div className="col-12 col-lg-2">
								<h2 className="display-4 font-family-poppins fw-bold stroke-text">03</h2>
							</div>
							<div className="col-12 col-lg-8">
								<h3 className="display-6 fw-medium">Workspace and energy support</h3>
								<ul className="list-inline-dot">
									<li>Hub access</li>
									<li>Transport</li>
									<li>Energy</li>
								</ul>
							</div>
							<div className="col-12 col-lg-2 text-lg-end">
								<a className="d-inline-block mt-3 mt-lg-0" aria-label="Workspace and energy support" href="/vouchers">
									<i aria-hidden="true"><ArrowRight size="1em"/></i>
								</a>
							</div>
						</div>
					</div>
					
					<hr className="hr-diagonal"/>
					<div className="py-4" data-cue="fadeIn">
						<div className="row align-items-center g-1">
							<div className="col-12 col-lg-2">
								<h2 className="display-4 font-family-poppins fw-bold stroke-text">04</h2>
							</div>
							<div className="col-12 col-lg-8">
								<h3 className="display-6 fw-medium">Hiring for businesses</h3>
								<ul className="list-inline-dot">
									<li>Freelancer search</li>
									<li>Invitations</li>
									<li>Projects</li>
								</ul>
							</div>
							<div className="col-12 col-lg-2 text-lg-end">
								<a className="d-inline-block mt-3 mt-lg-0" aria-label="Hiring for businesses" href="/business">
									<i aria-hidden="true"><ArrowRight size="1em"/></i>
								</a>
							</div>
						</div>
					</div>
					<hr className="hr-diagonal"/>
				</div>
			</div>

			<div className="section-spacing pt-0 px-3 px-md-4 px-xxl-5">
				<div className="kontract-cta-film border-radius-2">
					<HeroFilm variant="cta"/>
					<div className="bg-gradient-2 bg-opacity-20">
						<div className="section-spacing-lg bg-black-60 px-4 px-md-5 text-center">
							<div className="container">
								<div className="row">
									<div className="col-12 col-lg-10 offset-lg-1 col-xl-8 offset-xl-2">
										<div className="h1 display-4 text-white">Make it official.</div>
										<p className="fs-5">Write an agreement or open the one your client or freelancer shared.</p>
										<ul className="list-inline-2xl mt-4" data-cues="slideInUp">
											<li>
												<a className="button button-rounded button-lg button-gradient-2" href="/workspace?create=1">Create Contract</a>
											</li>
											<li>
												<a className="link-hover-line" href="/workspace?review=1">Join Contract</a>	
											</li>
										</ul>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div className="section-spacing pt-0">
				<div className="container">
					<div id="how" className="row g-4 g-xl-5 align-items-center">
						<div className="col-12 col-lg-6 col-xl-5">
							<h2 className="display-5 fw-medium">How <span className="text-highlight-gradient-2">Kontract</span> works</h2>
							
							<div className="process-box process-gradient-2 active mt-5" data-cue="slideInRight">
								<div className="process-order">
									<span>1</span>
								</div>
								<h4>Set the terms</h4>
								<p>Define the scope, deadlines, and deliverables.</p>
							</div>
							
							<div className="process-box process-gradient-2 mt-4" data-cue="slideInRight">
								<div className="process-order">
									<span>2</span>
								</div>
								<h4>Share and fund</h4>
								<p>Invite the other party to review and fund the first milestone.</p>
							</div>
							
							<div className="process-box process-gradient-2 mt-4" data-cue="slideInRight">
								<div className="process-order">
									<span>3</span>
								</div>
								<h4>Deliver and review</h4>
								<p>Submit the work and review it against the agreed terms.</p>
							</div>
						</div>
						<div className="col-12 col-lg-6 col-xl-7">
							<img loading="lazy" decoding="async" src="/nuur/media/discussion.webp" alt="Two colleagues discussing a project" data-bottom-top="transform: translateY(10px)" data-top-bottom="transform: translateY(-50px)"/>
						</div>
					</div>
				</div>
			</div>

			<div className="container">
				<hr className="hr-diagonal"/>
			</div>

			<div className="section-spacing">
				<div className="container">
					<div className="row g-4 g-xl-5 align-items-center">
						<div className="col-12 col-lg-6">
							<h2 className="display-5 fw-medium">Explore your <span className="text-highlight-gradient-2">workspace</span></h2>
							<ul className="list-inline mt-3">
								<li>
									<a className="button-circle button-circle-dark button-circle-hover-slide blog-slider-3-prev" aria-label="Previous workspace card" href="#explore">
										<i aria-hidden="true"><ArrowLeft size="1em"/></i>
										<i aria-hidden="true"><ArrowLeft size="1em"/></i>
									</a>
								</li>
								<li>
									<a className="button-circle button-circle-dark button-circle-hover-slide blog-slider-3-next" aria-label="Next workspace card" href="#explore">
										<i aria-hidden="true"><ArrowRight size="1em"/></i>
										<i aria-hidden="true"><ArrowRight size="1em"/></i>
									</a>
								</li>
							</ul>
						</div>
						<div className="col-12 col-lg-6">
							<p>Start an agreement, review an invitation, or open your business workspace.</p>
							<div className="mt-3">
								<a className="button-fancy-gradient-2" href="/workspace">Open workspace</a>
							</div>
						</div>
					</div>
					<div id="explore" className="swiper blog-slider-3 mt-4 mt-lg-5">
						<div className="swiper-wrapper">
							
							<div className="swiper-slide">
								<div className="float-card">
									<div className="img-link-box">
										<a href="/workspace?create=1">
											<img loading="lazy" decoding="async" src="/nuur/media/laptop.webp" alt="A woman working on a laptop"/>
										</a>
									</div>
									<div className="float-card-text bg-white border-radius">
										<h4 className="mb-0">
											<a className="link-hover-line" href="/workspace?create=1">Create an agreement</a>
										</h4>
									</div>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="float-card">
									<div className="img-link-box">
										<a href="/workspace?review=1">
											<img loading="lazy" decoding="async" src="/nuur/media/technologist.webp" alt="A professional working at a computer"/>
										</a>
									</div>
									<div className="float-card-text bg-white border-radius">
										<h4 className="mb-0">
											<a className="link-hover-line" href="/workspace?review=1">Review an invitation</a>
										</h4>
									</div>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="float-card">
									<div className="img-link-box">
										<a href="/workspace/business?section=freelancers">
											<span className="kontract-card-symbol" role="img" aria-label="Find a freelancer"><BriefcaseBusiness size={76} strokeWidth={1.4}/></span>
										</a>
									</div>
									<div className="float-card-text bg-white border-radius">
										<h4 className="mb-0">
											<a className="link-hover-line" href="/workspace/business?section=freelancers">Find a freelancer</a>
										</h4>
									</div>
								</div>
							</div>
							
							<div className="swiper-slide">
								<div className="float-card">
									<div className="img-link-box">
										<a href="/vouchers">
											<span className="kontract-card-symbol" role="img" aria-label="Check a voucher"><PackageCheck size={76} strokeWidth={1.4}/></span>
										</a>
									</div>
									<div className="float-card-text bg-white border-radius">
										<h4 className="mb-0">
											<a className="link-hover-line" href="/vouchers">Check a voucher</a>
										</h4>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div className="bg-dark">
				<div className="section-spacing-xs">
					<div className="container">
						<div className="row g-4 g-lg-5">
							<div className="col-12 col-lg-3">
								<a className="site-brand site-brand-footer" href="/" aria-label="Kontract by Chaise home"><Brand/></a>
								<p>Project agreements and milestone workflows by Chaise.</p>
								<ul className="list-inline-lg mt-2 mt-lg-3">
									<li>
										<a aria-label="Create Contract" href="/workspace?create=1"><i aria-hidden="true"><FileText size="1em"/></i></a>
									</li>
									<li>
										<a aria-label="Explore Kontract for Business" href="/business"><i aria-hidden="true"><BriefcaseBusiness size="1em"/></i></a>
									</li>
									<li>
										<a aria-label="Check a voucher" href="/vouchers"><i aria-hidden="true"><Wallet size="1em"/></i></a>
									</li>
								</ul>
							</div>
							<div className="col-6 col-lg-2 offset-lg-1">
								<h6 className="sm-heading">Explore</h6>
								<ul className="list-unstyled mt-3">
									<li>
										<a className="link-hover-line" href="#about">About us</a>
									</li>
									<li>
										<a className="link-hover-line" href="#support">Services</a>
									</li>
									<li>
										<a className="link-hover-line" href="#how">How it works</a>
									</li>
									<li>
										<a className="link-hover-line" href="/business">For businesses</a>
									</li>
								</ul>
							</div>
							<div className="col-6 col-lg-2">
								<h6 className="sm-heading">Useful</h6>
								<ul className="list-unstyled mt-3">
									<li>
										<a className="link-hover-line" href="/workspace?create=1">Create Contract</a>
									</li>
									<li>
										<a className="link-hover-line" href="/workspace?review=1">Join Contract</a>
									</li>
									<li>
										<a className="link-hover-line" href="/vouchers">Check voucher</a>
									</li>
									<li>
										<a className="link-hover-line" href="/workspace?login=1">Sign in</a>
									</li>
								</ul>
							</div>
							<div className="col-12 col-md-6 col-lg-4">
								<div>
									<h3 className="mb-1">Freelancer workspace</h3>
									<p>Manage projects and submissions</p>
								</div>
								<div className="mt-3 mt-lg-4">
									<h3 className="mb-1">Business workspace</h3>
									<p>Hire and manage freelancers</p>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className="container">
					<hr className="hr-diagonal"/>
					<div className="py-4">
						<div className="row g-2">
							<div className="col-12 col-md-6 text-center text-md-start">
								<p>Kontract by Chaise · Payments and credit are simulated.</p>
							</div>
							<div className="col-12 col-md-6 text-center text-md-end">
								<ul className="list-inline-dot">
									<li><a className="link-hover-line" href="/workspace">Workspace</a></li>
									<li><a className="link-hover-line" href="/business">Business</a></li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>

		</main>

		<div className="cursors">
			<div className="cursor-inner"></div>
		</div>

		<div className="scrolltotop icon-lg">
			<i aria-hidden="true"><ArrowUp size="1em"/></i>
		</div>
<NuurScripts/></div>;
}
