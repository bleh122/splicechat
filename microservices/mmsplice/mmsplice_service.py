from mmsplice.vcf_dataloader import SplicingVCFDataloader
from mmsplice import MMSplice, predict_save, predict_all_table
from mmsplice.utils import max_varEff

from flask import Flask
from flask import Response
from flask import request
from flask_cors import CORS

import json

# example files
gtf = 'test.gtf'
vcf = 'test.vcf.gz'
fasta = 'reference.fa'

app = Flask(__name__)
CORS(app, resources={r'/*': {'origins': '*'}})

@app.route('/')
def query():
    try:
        # if (not json.loads(request.data)['isValid']):
        #     raise Exception('Invalid Variant')
        dl = SplicingVCFDataloader(gtf, fasta, vcf, tissue_specific=False)
        model = MMSplice()
        predictions = predict_all_table(model, dl, pathogenicity=True, splicing_efficiency=True)
        print(str(predictions))
        return Response(predictions.to_json(orient='records'), status=200)
    except:
        return Response('An invalid variant or variant MMSplice cannot handle was supplied.', status=500)

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True)
