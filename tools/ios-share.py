# Shares the pictures to take between a few Macs, so that each has about as many. An app with many screens is cut in parts: "Parts:2/4".
import json,os,sys
apps=[a for a in sys.stdin.read().split() if os.path.isdir('ios/Apps/'+a)];n=int(sys.argv[1]);units=[]
for a in apps:
    f=f'ios/Apps/{a}/app.json';c=len(json.load(open(f)).get('shots',[1])) if os.path.exists(f) else 1;k=max(1,-(-c//60));units+=[(c/k+4,a if k==1 else f'{a}:{i+1}/{k}') for i in range(k)]
bins=[[0,[]] for _ in range(min(n,len(units)))]
for w,u in sorted(units,reverse=True): b=min(bins,key=lambda b:b[0]);b[0]+=w;b[1].append(u)
print(json.dumps([' '.join(b[1]) for b in bins]))
